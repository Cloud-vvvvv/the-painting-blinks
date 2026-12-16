// Game flow: map <-> hunt, mouse and keyboard input, the round timer,
// progress saved locally, and the staged screenshot states.

import { newRun, clickPanel, useHint, PANEL_W, PANEL_H } from "./engine.js";
import { drawHunt, drawMap, mapHit, LEFT_X, RIGHT_X, PANEL_Y } from "./render.js";
import { SHOT_STAGES } from "./shots.js";
import { playFind, playMiss, playHint, playWin, playLose } from "./sound.js";
import { MODES } from "./data-galleries.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const mouse = { x: 640, y: 360 };

const progress = loadProgress();
let screen = "map";
let selectedGallery = 0;
let run = null;
let lastTick = performance.now();

function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem("painting-blinks") || "{}");
    return {
      cleared: new Set(raw.cleared || []),
      stamps: new Set(raw.stamps || []),
    };
  } catch {
    return { cleared: new Set(), stamps: new Set() };
  }
}

function saveProgress() {
  try {
    localStorage.setItem("painting-blinks", JSON.stringify({
      cleared: [...progress.cleared],
      stamps: [...progress.stamps],
    }));
  } catch { /* private mode: progress simply does not persist */ }
}

function startHunt(galleryIndex, huntIndex) {
  selectedGallery = galleryIndex;
  run = newRun(galleryIndex, huntIndex);
  screen = "hunt";
}

let endlessSalt = 0;
function startEndless() {
  endlessSalt += 1;
  const gallery = Math.floor(Math.random() * 12);
  const hunt = Math.floor(Math.random() * MODES.length);
  selectedGallery = gallery;
  run = newRun(gallery, hunt, endlessSalt * 131 + Math.floor(Math.random() * 100000));
  run.endless = true;
  run.message = "Endless Night — a fresh gallery, seeded for you alone.";
  run.messageUntil = performance.now() + 4200;
  screen = "hunt";
}

function firstUncleared(galleryIndex) {
  for (let h = 0; h < MODES.length; h++) {
    if (!progress.cleared.has(`${galleryIndex}:${h}`)) return h;
  }
  return 0;
}

function nextHunt() {
  if (!run) return;
  const { galleryIndex, huntIndex } = run.hunt;
  if (huntIndex + 1 < MODES.length) startHunt(galleryIndex, huntIndex + 1);
  else startHunt((galleryIndex + 1) % 12, 0);
}

function finishIfOver() {
  if (!run || !run.over || run.recorded) return;
  run.recorded = true;
  if (run.won && !run.endless) {
    progress.cleared.add(`${run.hunt.galleryIndex}:${run.hunt.huntIndex}`);
    progress.stamps.add(run.hunt.galleryIndex);
    saveProgress();
    playWin();
  } else {
    playLose();
  }
}

function panelClick(mx, my) {
  const now = performance.now();
  for (const panelX of [LEFT_X, RIGHT_X]) {
    if (mx < panelX || mx > panelX + PANEL_W || my < PANEL_Y || my > PANEL_Y + PANEL_H) continue;
    let px = mx - panelX;
    const py = my - PANEL_Y;
    if (panelX === RIGHT_X && run.hunt.mode.id === "mirror") px = PANEL_W - px;
    const before = run.found;
    const result = clickPanel(run, px, py, now);
    if (result === "find") {
      const diff = run.hunt.diffs.find((d) => d.found && run.found === before + 1);
      playFind(run.combo, diff && diff.kind === "awake");
    } else if (result === "miss") {
      const miss = run.misses[run.misses.length - 1];
      if (miss) { miss.panelX = panelX; miss.x = mx - panelX; }
      playMiss();
    }
    finishIfOver();
    return;
  }
}

canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
  mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
});

function updateMouse(event){const rect=canvas.getBoundingClientRect();mouse.x=(event.clientX-rect.left)*(canvas.width/rect.width);mouse.y=(event.clientY-rect.top)*(canvas.height/rect.height);}
canvas.addEventListener("touchmove",(event)=>{if(event.touches[0])updateMouse(event.touches[0]);},{passive:true});
canvas.addEventListener("click", (event) => { updateMouse(event);
  if (screen === "map") {
    const gallery = mapHit(mouse.x, mouse.y);
    if (gallery >= 0) startHunt(gallery, firstUncleared(gallery));
    return;
  }
  if (run && !run.over) {
    const by = PANEL_Y + PANEL_H + 44;
    if (mouse.y >= by + 38 && mouse.y <= by + 68 && mouse.x >= 980 && mouse.x <= 1098) {
      if (useHint(run, performance.now())) playHint();
      return;
    }
    if (mouse.y >= by + 38 && mouse.y <= by + 68 && mouse.x >= 1110 && mouse.x <= 1228) {
      screen = "map"; return;
    }
    panelClick(mouse.x, mouse.y);
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (screen === "map") {
    if (key >= "1" && key <= "9") startHunt(Number(key) - 1, firstUncleared(Number(key) - 1));
    else if (key === "e") startEndless();
    return;
  }
  if (!run) return;
  const now = performance.now();
  if (key === "m" && run.hunt.mode.id === "memory" && !run.over && now > run.curtainAt) {
    if (now > run.peekUntil) {
      run.peekUntil = now + 2500;
      run.score = Math.max(0, run.score - 50);
    }
  } else if (key === "m") {
    screen = "map";
  } else if (key === "h") {
    if (useHint(run, now)) playHint();
  } else if (key === "r") {
    startHunt(run.hunt.galleryIndex, run.hunt.huntIndex);
  } else if (key === "enter" && run.over) {
    if (run.endless) startEndless(); else nextHunt();
  } else if (key === "e" && run.over) {
    startEndless();
  } else if (key === "escape") {
    screen = "map";
  }
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (screen === "hunt" && run) {
    if (!run.over && !staged) {
      run.secondsLeft -= dt;
      if (run.secondsLeft <= 0) {
        run.secondsLeft = 0;
        run.over = true;
        run.won = false;
        run.message = "Dawn. The museum locks its secrets away.";
        finishIfOver();
      }
    }
    drawHunt(ctx, run, now, mouse);
  } else {
    drawMap(ctx, progress, selectedGallery);
  }
  requestAnimationFrame(frame);
}

// Staged screenshot states (?shot=1..4) render one honest mid-hunt frame.
const shotParam = new URLSearchParams(location.search).get("shot");
const staged = shotParam && SHOT_STAGES[shotParam];
if (staged) {
  const stagedRun = SHOT_STAGES[shotParam]();
  if (stagedRun) {
    run = stagedRun;
    run.staged = true;
    screen = "hunt";
    if (shotParam === "3") {
      const awake = run.hunt.left[run.hunt.awakeSlot];
      mouse.x = RIGHT_X + awake.x;
      mouse.y = PANEL_Y + awake.y;
    }
  } else {
    screen = "map";
    for (let g = 0; g < 5; g++) {
      progress.cleared.add(`${g}:0`);
      progress.cleared.add(`${g}:1`);
      progress.stamps.add(g);
    }
    progress.cleared.add("0:2");
  }
}

requestAnimationFrame(frame);
