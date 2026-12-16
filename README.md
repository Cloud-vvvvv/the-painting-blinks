# THE PAINTING BLINKS

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Cloud-vvvvv/the-painting-blinks/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Cloud-vvvvv/the-painting-blinks/reward.svg)

**One exhibit is awake. Spot the changes — catch it blinking.**

A living-museum spot-the-difference hunt for the
[make.fun best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Every round shows the same gallery twice — at dusk, and after midnight.
Between the two pictures, 5 to 10 things changed: an exhibit vanished,
changed colour, was swapped, grew, turned, tilted or slid. And in every
single round, exactly one exhibit **woke up**: its eyes are open in the
midnight panel, following your cursor, blinking when it thinks you are
not looking. It double-blinks every few seconds; clicking it in the blink
window pays +400 (awake alone +150) — hints will never point at it, and
nothing rings or highlights it: the open eyes are the only tell.

## Depth

- **12 galleries**, each with its own palette, keeper and exhibit pool —
  the Gilded Menagerie, Hall of Tides, Clockwork Wing, Gallery of Masks,
  Botanical Vault, Armoury of Echoes, Porcelain Court, Observatory Annex,
  Toy Attic, Crypt of Kings, Sunroom, and the Vault of the First Blink.
- **7 distinct night rounds per gallery** (first, second, mirror, memory,
  blackout, curator, grand blink) — 84 curated seeded hunts in total,
  each with its own gallery plate, layout composition and keeper livery;
  16 exhibits per scene, 15 exhibit kinds, plus a crowded
  identical dressing layer (shelves of bottles and books, sconces,
  chandelier, rope barrier, topiary, and the museum cat asleep on the
  rug) so changes hide by crowding, champion-scene style.
- **Every gallery tells its own story**: cage bars and paw prints in the
  Menagerie, portholes and an anchor in the Hall of Tides, wall gears in
  the Clockwork Wing, mask silhouettes and a one-night playbill, vines
  under a glass dome, shields and a banner, a porcelain plate wall, a
  star chart and telescope, toy blocks and a kite, crypt torches,
  sunroom windows, watching-eye motifs in the Vault — identical in both
  panels, so storytelling never creates an uncounted difference.
- **Painted, not flat**: generated gouache-style raster plates, exhibit
  sprites and keeper sprites (disclosed below, not human hand-painted
  art), unified by a whole-panel matte oil finish (soft bloom,
  warm-cool grade, canvas grain and weave) applied identically to
  both panels, so it can never create or hide a difference. A fractal-noise displacement pass gives every panel
  hand-inked wobbly edges (identical field both sides), exhibits are
  drawn large, and the animated night keeper (breathing, swaying lantern,
  flickering lamplight, drifting dust — same phase both panels) stands
  in every room in a different coat livery and stance per gallery
  (12 keeper variants), champion-style.
- **Seven round kinds**: first and second rounds, a Mirror Round (the midnight
  panel is reflected), a Memory Round (the dusk panel curtains itself
  after six seconds; peek for 50 points), a Blackout Round (your torch
  is the only witness), plus the Curator's Round and the 10-change
  Grand Blink.
- **Endless Night** (`E`): fresh seeded hunts forever, beyond the 84.
- Hearts, a dawn timer, combo scoring, two hints per round, stars,
  blink stamps for each gallery cleared, and eight night-guard ranks.
  Progress persists locally.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```
node serve.ts   # http://localhost:8080
```

Click a change in either picture (either panel counts; re-clicking a
circled change is never punished, and every seeded change is guaranteed
visible — no invisible recolours or flips). On-screen Hint/Map buttons,
or keys: `H` hint, `M` map (or peek in a Memory Round), `R` restart,
`Enter` next hunt after a round ends.

## Build / verify

```
node test.mjs                       # logic + fairness checks over all 84 hunts
node capture.mjs                    # retake the four screenshots
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # dossier.json
```

Exhibits are painterly raster sprites in `game/assets/exhibits/` — three
distinct painted designs for each of the 15 kinds (45 sprites), seeded per
slot and identical in both panels — over twelve distinct generated backdrop
plates (`game/assets/galleries/gallery-00.jpg` … `gallery-11.jpg`, one per
gallery) with twelve keeper livery sprites
`game/assets/keepers/keeper-00.png` … `keeper-11.png`; dressing is drawn in `game/src/art-scene.js`; hunts are seeded and deterministic
(`game/src/engine.js`), so every player hunts the same museum.


Art note: twelve generated painterly gallery plates, one distinct room per gallery (the same plate under both panels, so no uncounted differences), all 15 exhibit kinds have three generated gouache designs each (seeded style identical both sides; variant = hue grade/flip/tilt/grow/awake eyes), and the night keeper is a generated painterly character sprite in twelve coat-livery/stance variants, animated identically in both panels. Each gallery also has its own seeded exhibit layout composition. Dressing/story props are drawn in code with a hand-drawn edge wobble and oil-paint finish; a final matte gouache pass (dry-brush impasto strokes, warm paper grade, canvas grain) is laid identically over both panels so plates, exhibits and keeper share one painted surface, and found-markers are matte gilt chalk rings rather than digital glow. Generated illustration, not human hand-painted art.
