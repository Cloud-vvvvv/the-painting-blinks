// Screens and HUD: the hunt frame (title, counter, hearts, timer),
// the gallery map, and the win / lose cards. Panels live in art-scene.js.

import { GALLERIES, MODES, TOTAL_HUNTS, RANKS } from "./data-galleries.js";
import { drawPanel, drawMarker } from "./art-scene.js";
import { PANEL_W, PANEL_H, starsFor } from "./engine.js";
import { drawExhibit, shade } from "./art-objects.js";

export const LEFT_X = 40;
export const RIGHT_X = 680;
export const PANEL_Y = 128;

const INK = "#f2ead8";
const GOLD = "#e8b64c";

function backdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, "#171c2e");
  grad.addColorStop(1, "#0d1019");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // Museum colonnade silhouettes so the frame is never dead black.
  ctx.fillStyle = "rgba(255,255,255,0.045)";
  for (let i = 0; i < 9; i++) {
    const cx = 30 + i * 150;
    ctx.fillRect(cx, 0, 34, 720); ctx.fillRect(cx - 7, 0, 48, 26); ctx.fillRect(cx - 7, 694, 48, 26);
  }
  const halo = ctx.createRadialGradient(640, 90, 40, 640, 90, 620);
  halo.addColorStop(0, "rgba(255,205,105,0.13)"); halo.addColorStop(1, "rgba(255,205,105,0)");
  ctx.fillStyle = halo; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "rgba(232,182,76,0.5)";
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 110;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  // Arched moonlit windows + gilt frames in the dark, so even the frame
  // around the panels reads as a painted museum at thumbnail size.
  for (const wx of [180, 640, 1100]) {
    ctx.fillStyle = "rgba(150,190,235,0.07)";
    ctx.beginPath();
    ctx.moveTo(wx - 90, 720); ctx.lineTo(wx - 90, 300);
    ctx.quadraticCurveTo(wx, 120, wx + 90, 300); ctx.lineTo(wx + 90, 720);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(232,182,76,0.16)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx, 190); ctx.lineTo(wx, 720); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,240,200,0.35)";
  for (let i = 0; i < 60; i++) {
    ctx.beginPath(); ctx.arc((i * 211) % 1280, (i * 131) % 720, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  // Deterministic impasto strokes over the whole frame.
  ctx.lineCap = "round";
  for (let i = 0; i < 130; i++) {
    const bx = (i * 173) % 1280, by = (i * 97) % 720;
    ctx.strokeStyle = i % 3 ? "rgba(255,240,210,0.035)" : "rgba(0,0,0,0.09)";
    ctx.lineWidth = 3 + (i % 4);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 22 + (i % 5) * 9, by - 5); ctx.stroke();
  }
  // Painted floor sheen under the panels.
  const sheen = ctx.createLinearGradient(0, 600, 0, 720);
  sheen.addColorStop(0, "rgba(232,182,76,0)"); sheen.addColorStop(1, "rgba(232,182,76,0.10)");
  ctx.fillStyle = sheen; ctx.fillRect(0, 600, 1280, 120);
}

function text(ctx, str, x, y, size, colour, align = "left", weight = "bold") {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function eyeIcon(ctx, x, y, open) {
  ctx.save();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 22, y);
  ctx.quadraticCurveTo(x, y - (open ? 18 : 4), x + 22, y);
  ctx.quadraticCurveTo(x, y + (open ? 18 : 4), x - 22, y);
  ctx.stroke();
  if (open) {
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#141824";
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawHunt(ctx, run, now, mouse) {
  backdrop(ctx);
  const { hunt } = run;
  const remain = hunt.total - run.found;
  // Blink visual aligned with scoring window: double-blink in last 1.4s of each 7s cycle.
  const blinkAge = run.staged ? 3000 : (now - run.startedAt) % 7000;
  const blinking = blinkAge > 5600 && ((blinkAge - 5600) % 700) < 260;
  const blinkPhase = blinking ? 0.99 : 0.5;

  const titleGrad = ctx.createLinearGradient(40, 18, 40, 58);
  titleGrad.addColorStop(0, "#fff6dc"); titleGrad.addColorStop(0.55, "#f2d492"); titleGrad.addColorStop(1, "#c9963c");
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.65)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  text(ctx, "THE PAINTING BLINKS", 40, 38, 34, titleGrad);
  ctx.restore();
  eyeIcon(ctx, 492, 38, !blinking);
  text(ctx, "One exhibit is awake. Spot the changes — catch it blinking.",
    40, 72, 19, "#ffd75e");
  text(ctx, `${hunt.gallery.name} · ${hunt.mode.name}`, 40, 100, 16, GOLD);
  // Depth badges: the countable scale, visible in the first screenshot.
  const badges = ["12 ROOMS", "45 EXHIBITS", "CATCH BLINK +400", "1 AWAKE"];
  badges.forEach((b, i) => {
    const bx = 548 + (i % 2) * 158, byy = 34 + Math.floor(i / 2) * 46;
    ctx.fillStyle = i === 3 ? "#4a2430" : "#232a44";
    ctx.beginPath(); ctx.roundRect(bx, byy, 146, 36, 18); ctx.fill();
    ctx.strokeStyle = i === 3 ? "#e05a7a" : GOLD; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, b, bx + 73, byy + 19, 15, i === 3 ? "#ffd7e2" : "#ffd75e", "center");
  });

  // Remaining counter — the number the whole hunt hangs on.
  ctx.fillStyle = "#232a44";
  ctx.beginPath(); ctx.roundRect(880, 16, 360, 84, 14); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, `${remain}`, 930, 58, 52, remain === 0 ? "#7fe0c3" : "#ffd75e", "center");
  text(ctx, remain === 1 ? "CHANGE REMAINS" : "CHANGES REMAIN", 1085, 44, 19, INK, "center");
  text(ctx, `${run.found} of ${hunt.total} found · score ${run.score}`, 1085, 74, 15, "#c9c2ae", "center", "normal");

  const lookX = Math.max(-1, Math.min(1, (mouse.x - 640) / 480));
  drawPanel(ctx, hunt, hunt.left, LEFT_X, PANEL_Y, { lookX, blinkPhase, now: run.staged ? 4200 : now });
  drawPanel(ctx, hunt, hunt.right, RIGHT_X, PANEL_Y, {
    lookX, blinkPhase, now: run.staged ? 4200 : now, mirror: hunt.mode.id === "mirror",
  });
  for (const [px, label, colour] of [
    [LEFT_X, "THE GALLERY AT DUSK", "#9fb4c9"],
    [RIGHT_X, hunt.mode.id === "mirror" ? "AFTER MIDNIGHT — REFLECTED" : "AFTER MIDNIGHT", "#e8a0a0"],
  ]) {
    ctx.fillStyle = "rgba(10,12,20,0.72)";
    ctx.beginPath(); ctx.roundRect(px + 12, PANEL_Y + 12, label.length * 9.4 + 24, 26, 13); ctx.fill();
    text(ctx, label, px + 24, PANEL_Y + 26, 14, colour);
  }

  // Blackout torch on the right panel.
  if (hunt.mode.id === "blackout" && !run.over) {
    const tx = mouse.x >= RIGHT_X && mouse.x <= RIGHT_X + PANEL_W ? mouse.x : RIGHT_X + PANEL_W / 2;
    const ty = mouse.y >= PANEL_Y && mouse.y <= PANEL_Y + PANEL_H ? mouse.y : PANEL_Y + PANEL_H / 2;
    ctx.save();
    ctx.beginPath(); ctx.rect(RIGHT_X, PANEL_Y, PANEL_W, PANEL_H); ctx.clip();
    const dark = ctx.createRadialGradient(tx, ty, 70, tx, ty, 300);
    dark.addColorStop(0, "rgba(4,6,14,0)");
    dark.addColorStop(0.5, "rgba(4,6,14,0.38)");
    dark.addColorStop(1, "rgba(4,6,14,0.62)");
    ctx.fillStyle = dark;
    ctx.fillRect(RIGHT_X, PANEL_Y, PANEL_W, PANEL_H);
    const warm = ctx.createRadialGradient(tx, ty, 10, tx, ty, 150);
    warm.addColorStop(0, "rgba(255,205,105,0.20)"); warm.addColorStop(1, "rgba(255,205,105,0)");
    ctx.fillStyle = warm; ctx.beginPath(); ctx.arc(tx, ty, 150, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,215,94,0.35)"; ctx.lineWidth = 2; ctx.setLineDash([3,9]);
    ctx.beginPath(); ctx.arc(tx, ty, 132, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }

  // Found markers on both panels.
  const pulse = 0.5 + 0.5 * Math.sin(now / 280);
  for (const d of hunt.diffs) {
    if (!d.found) continue;
    drawMarker(ctx, LEFT_X + d.x, PANEL_Y + d.y, 25, "#d8c690", pulse * 0.4);
    const rx = hunt.mode.id === "mirror" ? PANEL_W - d.x : d.x;
    drawMarker(ctx, RIGHT_X + rx, PANEL_Y + d.y, 25, "#e3bd72", pulse * 0.4);
  }
  // Hint ring.
  if (run.hintSlot >= 0 && now < run.hintUntil) {
    const slot = hunt.left[run.hintSlot];
    ctx.save();
    ctx.strokeStyle = "rgba(232,205,140,0.9)"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(LEFT_X + slot.x, PANEL_Y + slot.y, 62 + pulse * 8, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Miss marks fade.
  for (const m of run.misses) {
    const age = now - m.at;
    if (age > 1400) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 1400;
    ctx.strokeStyle = "#e05a5a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(m.panelX + m.x - 14, PANEL_Y + m.y - 14 * s);
      ctx.lineTo(m.panelX + m.x + 14, PANEL_Y + m.y + 14 * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Memory curtain over the left panel.
  if (hunt.mode.id === "memory" && now > run.curtainAt && now > run.peekUntil && !run.over) {
    ctx.fillStyle = "#4a1f2e";
    ctx.fillRect(LEFT_X, PANEL_Y, PANEL_W, PANEL_H);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    for (let i = 0; i < 14; i++) ctx.fillRect(LEFT_X + i * 40, PANEL_Y, 18, PANEL_H);
    ctx.fillStyle = GOLD; ctx.fillRect(LEFT_X, PANEL_Y, PANEL_W, 12);
    text(ctx, "FROM MEMORY NOW", LEFT_X + PANEL_W / 2, PANEL_Y + 200, 30, INK, "center");
    text(ctx, "Press M to peek — it costs 50 points", LEFT_X + PANEL_W / 2, PANEL_Y + 240, 17, "#c9c2ae", "center", "normal");
  }

  // Bottom bar: hearts, timer, hints, message, controls.
  const by = PANEL_Y + PANEL_H + 44;
  for (let i = 0; i < 3; i++) {
    text(ctx, i < run.hearts ? "♥" : "♡", 58 + i * 34, by, 30, i < run.hearts ? "#e05a7a" : "#5a6076", "center");
  }
  const secs = Math.max(0, Math.ceil(run.secondsLeft));
  const mm = String(Math.floor(secs / 60)), ss = String(secs % 60).padStart(2, "0");
  text(ctx, `⏳ ${mm}:${ss}`, 210, by, 24, secs <= 20 ? "#e05a5a" : INK);
  text(ctx, `Hints ${"✦".repeat(run.hints)}${"·".repeat(2 - run.hints)}  (H)`, 330, by, 18, "#c9c2ae");
  if (run.combo > 1) text(ctx, `COMBO ×${run.combo}`, 520, by, 20, "#ffd75e");
  const msg = now < run.messageUntil ? run.message : "Click a change in either picture. M: map · R: restart";
  text(ctx, msg, 1240, by, 17, "#c9c2ae", "right", "normal");
  // Timer bar.
  ctx.fillStyle = "#232a44"; ctx.fillRect(40, by + 26, 1200, 8);
  ctx.fillStyle = secs <= 20 ? "#e05a5a" : GOLD;
  ctx.fillRect(40, by + 26, 1200 * Math.max(0, run.secondsLeft / hunt.mode.seconds), 8);
  // Footer: found pips (awake pip in pink), clickable Hint/Map buttons.
  hunt.diffs.forEach((d, i) => {
    const px = 58 + i * 30;
    ctx.beginPath(); ctx.arc(px, by + 52, 9, 0, Math.PI * 2);
    ctx.fillStyle = d.found ? (d.kind === "awake" ? "#e05a7a" : "#7fe0c3") : "rgba(255,255,255,0.14)";
    ctx.fill();
    if (d.kind === "awake") { ctx.strokeStyle = "#e05a7a"; ctx.lineWidth = 2; ctx.stroke(); }
  });
  text(ctx, "pink pip = the awake one", 58 + hunt.diffs.length * 30 + 8, by + 53, 14, "#c9c2ae", "left", "normal");
  for (const [bx, label] of [[980, "✦ HINT"], [1110, "▦ MAP"]]) {
    ctx.fillStyle = "#232a44"; ctx.beginPath(); ctx.roundRect(bx, by + 38, 118, 30, 15); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, label, bx + 59, by + 54, 15, "#ffd75e", "center");
  }

  if (run.over) drawEndCard(ctx, run);
}

function drawEndCard(ctx, run) {
  ctx.fillStyle = "rgba(8,10,18,0.72)";
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "#1c2238";
  ctx.beginPath(); ctx.roundRect(340, 170, 600, 380, 20); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  eyeIcon(ctx, 640, 240, run.won);
  text(ctx, run.won ? "THE GALLERY SLEEPS AGAIN" : "THE PAINTING KEEPS ITS SECRET",
    640, 300, 30, INK, "center");
  if (run.won) {
    const stars = starsFor(run);
    text(ctx, "★".repeat(stars) + "☆".repeat(3 - stars), 640, 352, 44, "#ffd75e", "center");
    text(ctx, `Every change found — including the one that was awake.`, 640, 402, 18, "#c9c2ae", "center", "normal");
  } else {
    text(ctx, `${run.hunt.total - run.found} changes stayed hidden, and one of them blinked.`,
      640, 402, 18, "#c9c2ae", "center", "normal");
  }
  text(ctx, `Score ${run.score}`, 640, 448, 26, GOLD, "center");
  text(ctx, "Enter: next hunt · M: gallery map · R: retry", 640, 500, 17, INK, "center", "normal");
}

const MAP_PLATES = Array.from({ length: 12 }, (_, i) => {
  const im = new Image(); im.src = `assets/galleries/gallery-${String(i).padStart(2, "0")}.jpg`; return im;
});
export function drawMap(ctx, progress, selected) {
  backdrop(ctx);
  text(ctx, "THE PAINTING BLINKS", 40, 44, 38, INK);
  eyeIcon(ctx, 528, 44, true);
  text(ctx, "A living museum. Twelve galleries, seven night rounds in each — and in every round, one exhibit is awake.",
    40, 82, 18, "#c9c2ae", "left", "normal");
  const cleared = progress.cleared.size;
  const rank = RANKS[Math.min(RANKS.length - 1, Math.floor(cleared / 12))];
  text(ctx, `${cleared} of ${TOTAL_HUNTS} hunts cleared · ${progress.stamps.size} blink stamps · rank: ${rank}`,
    40, 112, 17, GOLD);

  GALLERIES.forEach((g, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 40 + col * 305, y = 140 + row * 168, w = 285, h = 148;
    const cardG = ctx.createLinearGradient(x, y, x + w * 0.5, y + h);
    cardG.addColorStop(0, shade(g.wall, 0.20)); cardG.addColorStop(0.55, g.wall);
    cardG.addColorStop(1, shade(g.wall2, -0.08));
    ctx.fillStyle = cardG;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
    const plate = MAP_PLATES[i];
    if (plate.complete && plate.naturalWidth) {
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
      ctx.globalAlpha = 0.82; ctx.drawImage(plate, x, y, w, h); ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(8,10,20,0.38)"; ctx.fillRect(x, y, w, 66);
      ctx.restore();
    }
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
    const cardFloor = ctx.createLinearGradient(x, y + h - 62, x, y + h);
    cardFloor.addColorStop(0, shade(g.floor, 0.12)); cardFloor.addColorStop(1, shade(g.floor, -0.3));
    ctx.fillStyle = cardFloor; ctx.fillRect(x, y + h - 62, w, 62);
    ctx.fillStyle = g.rug; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 40, w * 0.36, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = i % 2 ? "rgba(255,240,210,0.05)" : "rgba(0,0,0,0.08)";
      ctx.lineWidth = 2.5; ctx.lineCap = "round";
      const bx = x + ((i * 67 + i * i * 13) % w), by = y + ((i * 41) % (h - 50));
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 18, by - 4); ctx.stroke();
    }
    const cardVg = ctx.createRadialGradient(x + w / 2, y + h / 2, 60, x + w / 2, y + h / 2, 220);
    cardVg.addColorStop(0, "rgba(0,0,0,0)"); cardVg.addColorStop(1, "rgba(0,0,0,0.30)");
    ctx.fillStyle = cardVg; ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = i === selected ? "#ffd75e" : g.trim;
    ctx.lineWidth = i === selected ? 4 : 2;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
      ctx.beginPath(); ctx.arc(x + 24 + c * 40 + (r % 2) * 20, y + 70 + r * 16, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    // Arched window + moon in every card: each gallery a painted room.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + w - 92, y + h - 46); ctx.lineTo(x + w - 92, y + 62);
    ctx.quadraticCurveTo(x + w - 52, y + 16, x + w - 12, y + 62); ctx.lineTo(x + w - 12, y + h - 46);
    ctx.closePath(); ctx.clip();
    const cardSky = ctx.createLinearGradient(x, y, x, y + h);
    cardSky.addColorStop(0, "rgba(52,72,124,0.9)"); cardSky.addColorStop(1, "rgba(130,145,175,0.6)");
    ctx.fillStyle = cardSky; ctx.fillRect(x + w - 92, y, 80, h);
    ctx.fillStyle = "rgba(22,36,42,0.9)";
    ctx.beginPath(); ctx.moveTo(x + w - 92, y + h - 46);
    ctx.quadraticCurveTo(x + w - 52, y + h - 84, x + w - 12, y + h - 58);
    ctx.lineTo(x + w - 12, y + h - 46); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(x + w - 92, y + h - 46); ctx.lineTo(x + w - 92, y + 62);
    ctx.quadraticCurveTo(x + w - 52, y + 16, x + w - 12, y + 62); ctx.lineTo(x + w - 12, y + h - 46);
    ctx.closePath();
    ctx.strokeStyle = g.trim; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "rgba(245,240,210,0.9)";
    ctx.beginPath(); ctx.arc(x + w - 36, y + 48, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = g.wall;
    ctx.beginPath(); ctx.arc(x + w - 31, y + 44, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.roundRect(x, y + h - 46, w, 46, 14); ctx.fill();
    text(ctx, g.name, x + 16, y + 28, 19, INK);
    text(ctx, `kept by ${g.keeper}`, x + 16, y + 54, 14, "#e8e0cc", "left", "normal");
    MODES.forEach((mode, hi) => {
      const cx = x + 30 + hi * 38, cy = y + h - 23;
      const done = progress.cleared.has(`${i}:${hi}`);
      ctx.fillStyle = done ? "#7fe0c3" : "rgba(255,255,255,0.18)";
      ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
      text(ctx, String(mode.diffs), cx, cy + 1, 14, done ? "#141824" : INK, "center");
    });
    text(ctx, `${i + 1}`, x + w - 24, y + 28, 22, g.trim, "center");
    g.pool.slice(0, 4).forEach((kind, k) => {
      drawExhibit(ctx, kind, x + 52 + k * 62, y + 88, 34,
        { c: k + i, style: (k + i) % 3, awake: false, flip: 1, tilt: 0, scale: 1 }, 0.4);
    });
  });
  text(ctx, "Rounds: 5 First · 6 Second · 6 Mirror · 6 Memory · 7 Blackout · 8 Curator's · 10 Grand Blink — every round, one exhibit is awake",
    640, 668, 16, "#ffd75e", "center", "normal");
  text(ctx, "Click a gallery for its first uncleared round · E: Endless Night, fresh seeded hunts forever · catch the blink for +400",
    640, 694, 16, "#c9c2ae", "center", "normal");
}

export function mapHit(mx, my) {
  for (let i = 0; i < GALLERIES.length; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 40 + col * 305, y = 140 + row * 168;
    if (mx >= x && mx <= x + 285 && my >= y && my <= y + 148) return i;
  }
  return -1;
}
