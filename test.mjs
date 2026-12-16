// Logic tests: every hunt generates, carries its mode's difference count,
// always includes exactly one awake exhibit, and can be won by clicking
// each difference. Run: node test.mjs
import { buildHunt, newRun, clickPanel, useHint, starsFor } from "./game/src/engine.js";
import { GALLERIES, MODES, TOTAL_HUNTS } from "./game/src/data-galleries.js";

let checks = 0;
function assert(cond, label) {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${label}`);
}

assert(TOTAL_HUNTS === 84, "84 hunts");
let totalDiffs = 0;
for (let g = 0; g < GALLERIES.length; g++) {
  for (let h = 0; h < MODES.length; h++) {
    const hunt = buildHunt(g, h);
    assert(hunt.diffs.length === MODES[h].diffs, `diff count g${g} h${h}`);
    assert(hunt.left.length === 16 && hunt.right.length === 16, `16 exhibits g${g} h${h}`);
    const awake = hunt.diffs.filter((d) => d.kind === "awake");
    assert(awake.length === 1, `one awake g${g} h${h}`);
    assert(hunt.right[hunt.awakeSlot].variant.awake === true, `awake eyes open g${g} h${h}`);
    assert(hunt.left[hunt.awakeSlot].variant.awake === false, `awake asleep at dusk g${g} h${h}`);
    const slots = new Set(hunt.diffs.map((d) => d.slot));
    assert(slots.size === hunt.diffs.length, `distinct diff slots g${g} h${h}`);
    totalDiffs += hunt.diffs.length;
  }
}
assert(totalDiffs === 12 * (5 + 6 + 6 + 6 + 7 + 8 + 10), `total diffs ${totalDiffs}`);

// Deterministic: same hunt twice, same differences.
const a = buildHunt(3, 4), b = buildHunt(3, 4);
assert(JSON.stringify(a.diffs) === JSON.stringify(b.diffs), "seeded hunts are stable");

// A perfect run wins with three stars.
const run = newRun(0, 0);
for (const d of run.hunt.diffs) {
  assert(clickPanel(run, d.x, d.y, performance.now()) === "find", "click finds");
}
assert(run.won && run.over, "perfect run wins");
assert(starsFor(run) === 3, "perfect run is three stars");

// Three misses lose; hints are limited and never point at the awake one first.
const run2 = newRun(1, 2);
assert(useHint(run2, performance.now()) === true, "hint works");
assert(run2.hunt.diffs.find((d) => d.slot === run2.hintSlot).kind !== "awake", "hint spares the blink");
for (let i = 0; i < 3; i++) clickPanel(run2, 4, 4, performance.now());
assert(run2.over && !run2.won, "three misses lose");

// Endless Night salts produce fresh, valid hunts.
const e1 = buildHunt(0, 5, 12345), e2 = buildHunt(0, 5, 54321);
assert(JSON.stringify(e1.diffs) !== JSON.stringify(e2.diffs), "endless salts differ");
assert(e1.diffs.filter((d) => d.kind === "awake").length === 1, "endless hunt has its blink");

// Fairness: no invisible changes, reclicks unpunished, blink window pays.
for (let g = 0; g < GALLERIES.length; g++) for (let h = 0; h < MODES.length; h++) {
  const hunt = buildHunt(g, h);
  for (const d of hunt.diffs) {
    const kind = hunt.left[d.slot].kind;
    assert(!(d.kind === "recolor" && ["crown","candle","statue","sword"].includes(kind)), `visible recolor g${g} h${h}`);
    assert(!(d.kind === "flip" && ["lamp","plant"].includes(kind)), `visible flip g${g} h${h}`);
  }
}
const run3 = newRun(0, 0);
const first = run3.hunt.diffs.find((d) => d.kind !== "awake");
clickPanel(run3, first.x, first.y, performance.now());
const heartsBefore = run3.hearts;
assert(clickPanel(run3, first.x, first.y, performance.now()) === "again", "reclick unpunished");
assert(run3.hearts === heartsBefore, "reclick costs no heart");
const run4 = newRun(0, 0);
const awakeDiff = run4.hunt.diffs.find((d) => d.kind === "awake");
clickPanel(run4, awakeDiff.x, awakeDiff.y, run4.startedAt + 6000);
assert(run4.caughtBlink === true && run4.score >= 500, "blink window pays +400");

// Design variety is seeded and panel-identical: style never differs
// between panels (even on swap), and all three designs appear.
const stylesSeen = new Set();
for (let g = 0; g < GALLERIES.length; g++) for (let h = 0; h < MODES.length; h++) {
  const hunt = buildHunt(g, h);
  for (let i = 0; i < 16; i++) {
    assert(hunt.left[i].variant.style === hunt.right[i].variant.style, `style identical both panels g${g} h${h} slot${i}`);
    assert([0,1,2].includes(hunt.left[i].variant.style), `style in range g${g} h${h}`);
    stylesSeen.add(hunt.left[i].variant.style);
  }
}
assert(stylesSeen.size === 3, "all three exhibit designs in use");

// Layout composition is unique per gallery, identical both panels.
const layouts = new Set();
for (let g = 0; g < 12; g++) {
  const hunt = buildHunt(g, 0);
  layouts.add(hunt.left.map((e) => `${e.x},${e.y}`).join("|"));
  for (let i = 0; i < 16; i++) {
    const slide = hunt.diffs.some((d) => d.slot === i && d.kind === "slide");
    if (!slide) assert(hunt.left[i].x === hunt.right[i].x && hunt.left[i].y === hunt.right[i].y, `layout identical g${g} slot${i}`);
    assert(hunt.left[i].x >= 40 && hunt.left[i].x <= 520 && hunt.left[i].y >= 50 && hunt.left[i].y <= 420, `layout in panel g${g}`);
  }
}
assert(layouts.size === 12, "12 unique gallery layouts");

console.log(`all ${checks} checks passed (${TOTAL_HUNTS} hunts, ${totalDiffs} seeded differences)`);
