// Deterministic staged states for the four dossier screenshots.
// Each stage is a real run of the game with some finds already made,
// so the screenshots are honest renders of play, never mock-ups.

import { newRun } from "./engine.js";

function stage(gallery, hunt, finds, tweak) {
  const run = newRun(gallery, hunt);
  const now = performance.now();
  run.messageUntil = now + 60000;
  run.curtainAt = now + 60000;
  run.secondsLeft = run.hunt.mode.seconds * 0.72;
  run.score = 0;
  // Find the awake exhibit first, then ordinary changes, like a good player.
  // Ordinary changes found; the awake exhibit stays unfound, eyes open
  // and staring out of the midnight panel — the mechanism in the frame.
  const ordered = [...run.hunt.diffs].sort((a, b) =>
    (a.kind === "awake" ? 1 : 0) - (b.kind === "awake" ? 1 : 0));
  ordered.slice(0, finds).forEach((d, i) => {
    d.found = true;
    run.found += 1;
    run.score += 100 * (i + 1) + (d.kind === "awake" ? 150 : 0);
  });
  run.combo = finds;
  if (tweak) tweak(run, now);
  return run;
}

export const SHOT_STAGES = {
  // Cover: the Gilded Menagerie mid-hunt, three markers down, four remain,
  // and the awake portrait still staring out of the right panel.
  1: () => stage(10, 6, 5, (run) => {
    run.message = "Five found. The mask is watching you back.";
    run.hearts = 3; run.hints = 2;
  }),
  // Mirror round in the Hall of Tides.
  2: () => stage(1, 2, 2, (run) => {
    run.message = "The right panel is reflected. Trust nothing.";
  }),
  // Blackout round in the Vault, torch held over the awake mask.
  3: () => stage(11, 4, 3, (run) => {
    run.message = "The lights die. Your torch is the only witness.";
    run.hearts = 2;
  }),
  // The gallery map: twelve galleries, eighty-four hunts.
  4: () => null,
};
