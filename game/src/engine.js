// Hunt generation and rules. A hunt is one gallery scene shown twice;
// the right copy carries N seeded changes, always including one exhibit
// that woke up. Generation is pure and seeded, so every hunt is stable,
// testable and identical for every player.

import { GALLERIES, MODES } from "./data-galleries.js";

export const PANEL_W = 560;
export const PANEL_H = 470;

// Sixteen exhibit slots: five on the wall, four on pedestals,
// four on the floor, three hanging in the arch light.
export const SLOTS = [
  { x: 68,  y: 108, size: 60, row: "wall" },
  { x: 168, y: 98,  size: 66, row: "wall" },
  { x: 280, y: 92,  size: 72, row: "wall" },
  { x: 392, y: 98,  size: 66, row: "wall" },
  { x: 492, y: 108, size: 60, row: "wall" },
  { x: 92,  y: 252, size: 70, row: "pedestal" },
  { x: 218, y: 244, size: 76, row: "pedestal" },
  { x: 342, y: 244, size: 76, row: "pedestal" },
  { x: 468, y: 252, size: 70, row: "pedestal" },
  { x: 82,  y: 388, size: 64, row: "floor" },
  { x: 208, y: 396, size: 68, row: "floor" },
  { x: 352, y: 396, size: 68, row: "floor" },
  { x: 478, y: 388, size: 64, row: "floor" },
  { x: 34,  y: 196, size: 46, row: "hanging" },
  { x: 526, y: 196, size: 46, row: "hanging" },
  { x: 280, y: 182, size: 50, row: "hanging" },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const ASYMMETRIC = new Set(["ship", "teapot", "chair", "sword"]);
// Kinds whose palette is all one hue: a recolour would be invisible, so
// those slots grow or tilt instead — every seeded change must be seeable.
const LOW_CONTRAST = new Set(["crown", "candle", "statue", "sword"]);
const FACES = new Set(["portrait", "mask", "statue"]);

export function buildHunt(galleryIndex, huntIndex, salt = 0) {
  const gallery = GALLERIES[galleryIndex];
  const mode = MODES[huntIndex];
  const rng = mulberry32(1000003 * (galleryIndex + 1) + 9176 * (huntIndex + 1) + 7919 * salt + 20261216);

  // Exhibits sit where they belong: faces and clocks on the wall,
  // treasures on pedestals, furniture and plants on the floor.
  const ROW_KINDS = {
    wall: ["portrait", "mask", "clock", "sword", "portrait", "mask"],
    pedestal: ["vase", "statue", "crown", "globe", "teapot", "book", "candle", "ship"],
    floor: ["plant", "chair", "lamp", "statue", "clock", "globe", "book"],
    hanging: ["lamp", "candle", "mask", "book", "plant"],
  };
  const usedKinds = new Set();
  const kinds = SLOTS.map((slot) => {
    const fitting = ROW_KINDS[slot.row].filter((k) => gallery.pool.includes(k));
    const pool = fitting.length ? fitting : gallery.pool;
    const fresh = pool.filter((k) => !usedKinds.has(k));
    const pickFrom = fresh.length ? fresh : pool;
    const kind = pickFrom[Math.floor(rng() * pickFrom.length)];
    usedKinds.add(kind);
    return kind;
  });
  // Per-gallery composition: seeded layout jitter so no two rooms share
  // the same arrangement (identical in both panels, diff coords follow).
  const layoutRng = mulberry32(424243 * (galleryIndex + 1) + 20261216);
  const layout = SLOTS.map((slot) => ({
    x: Math.max(46, Math.min(PANEL_W - 46, slot.x + Math.round((layoutRng() - 0.5) * 30))),
    y: Math.max(58, Math.min(PANEL_H - 52, slot.y + Math.round((layoutRng() - 0.5) * 20))),
    size: slot.size + Math.round((layoutRng() - 0.5) * 10),
  }));
  const left = SLOTS.map((slot, i) => ({
    slot: i, kind: kinds[i], x: layout[i].x, y: layout[i].y, size: layout[i].size, row: slot.row,
    variant: { c: Math.floor(rng() * 5), style: Math.floor(rng() * 3), awake: false, flip: 1, tilt: 0, scale: 1 },
    hidden: false,
  }));
  const right = left.map((e) => ({ ...e, variant: { ...e.variant } }));

  // The awake exhibit: prefer a face, so the blink reads at thumbnail size.
  const faceSlots = left.filter((e) => FACES.has(e.kind)).map((e) => e.slot);
  const awakeSlot = faceSlots.length
    ? faceSlots[Math.floor(rng() * faceSlots.length)]
    : Math.floor(rng() * SLOTS.length);

  const others = shuffled(
    SLOTS.map((_, i) => i).filter((i) => i !== awakeSlot), rng,
  ).slice(0, mode.diffs - 1);
  const changeKinds = shuffled(
    ["vanish", "recolor", "swap", "grow", "flip", "tilt", "slide", "recolor", "vanish"], rng,
  );

  const diffs = [];
  const applyAwake = () => {
    right[awakeSlot].variant.awake = true;
    right[awakeSlot].variant.tilt = 0.1;
    diffs.push({ slot: awakeSlot, kind: "awake", x: left[awakeSlot].x, y: left[awakeSlot].y, r: 46, found: false });
  };
  applyAwake();

  others.forEach((slot, i) => {
    let kind = changeKinds[i % changeKinds.length];
    const target = right[slot];
    if (kind === "flip" && !ASYMMETRIC.has(target.kind)) kind = "tilt";
    if (kind === "recolor" && LOW_CONTRAST.has(target.kind)) kind = i % 2 ? "grow" : "tilt";
    if (kind === "vanish") target.hidden = true;
    else if (kind === "recolor") target.variant.c += 2;
    else if (kind === "swap") {
      const pool = gallery.pool.filter((k) => k !== target.kind);
      target.kind = pool[Math.floor(rng() * pool.length)];
      target.variant.c = Math.floor(rng() * 5);
    } else if (kind === "grow") target.variant.scale = 1.38;
    else if (kind === "flip") target.variant.flip = -1;
    else if (kind === "tilt") target.variant.tilt = 0.3;
    else if (kind === "slide") target.x += target.x > PANEL_W / 2 ? -38 : 38;
    diffs.push({ slot, kind, x: left[slot].x, y: left[slot].y, r: 44, found: false });
  });

  return {
    galleryIndex, huntIndex, salt, gallery, mode, left, right, diffs,
    awakeSlot, total: diffs.length,
  };
}

export function newRun(galleryIndex, huntIndex, salt = 0) {
  const hunt = buildHunt(galleryIndex, huntIndex, salt);
  return {
    hunt,
    found: 0,
    hearts: 3,
    hints: 2,
    score: 0,
    combo: 0,
    secondsLeft: hunt.mode.seconds,
    startedAt: performance.now(),
    lastFindAt: 0,
    misses: [],
    hintSlot: -1,
    hintUntil: 0,
    message: hunt.mode.blurb,
    messageUntil: performance.now() + 4200,
    over: false,
    won: false,
    curtainAt: hunt.mode.id === "memory" ? performance.now() + 6000 : 0,
    peekUntil: 0,
  };
}

// A click in panel coordinates. Returns "find" | "miss" | "again".
export function clickPanel(run, px, py, now) {
  if (run.over) return "again";
  // Re-clicking a change already circled is never punished.
  for (const d of run.hunt.diffs) {
    if (d.found && Math.hypot(px - d.x, py - d.y) < d.r) return "again";
  }
  const open = run.hunt.diffs.filter((d) => !d.found);
  let best = null, bestDist = Infinity;
  for (const d of open) {
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist < d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    best.found = true;
    run.found += 1;
    run.combo = now - run.lastFindAt < 9000 ? run.combo + 1 : 1;
    run.lastFindAt = now;
    // Catching it in the blink window (it double-blinks every ~7s, then
    // is exposed for 1.4s) pays the real bonus; awake alone pays less.
    const blinkAge = (now - run.startedAt) % 7000;
    const caughtBlink = best.kind === "awake" && blinkAge > 5600;
    run.caughtBlink = caughtBlink;
    run.score += 100 * run.combo + (best.kind === "awake" ? (caughtBlink ? 400 : 150) : 0);
    run.hintSlot = -1;
    run.message = best.kind === "awake"
      ? (caughtBlink ? "You caught the blink! +400 — it pretends to sleep again."
                     : "You caught it awake. It pretends to sleep again.")
      : `Found — ${run.hunt.total - run.found} still hiding.`;
    run.messageUntil = now + 2600;
    if (run.found >= run.hunt.total) {
      run.over = true; run.won = true;
      run.score += Math.round(run.secondsLeft) * 5 + run.hearts * 100;
    }
    return "find";
  }
  run.combo = 0;
  run.hearts -= 1;
  run.misses.push({ x: px, y: py, at: now });
  run.message = run.hearts > 0
    ? "Nothing changed there. The museum holds its breath."
    : "Three wrong touches. The lights go out on this round.";
  run.messageUntil = now + 2600;
  if (run.hearts <= 0) { run.over = true; run.won = false; }
  return "miss";
}

export function useHint(run, now) {
  if (run.over || run.hints <= 0) return false;
  const open = run.hunt.diffs.filter((d) => !d.found && d.kind !== "awake");
  const pool = open.length ? open : run.hunt.diffs.filter((d) => !d.found);
  if (!pool.length) return false;
  run.hints -= 1;
  run.score = Math.max(0, run.score - 75);
  run.hintSlot = pool[0].slot;
  run.hintUntil = now + 2400;
  return true;
}

export function starsFor(run) {
  if (!run.won) return 0;
  if (run.hearts === 3 && run.hints === 2) return 3;
  if (run.hearts >= 2) return 2;
  return 1;
}
