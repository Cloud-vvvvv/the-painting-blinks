// The twelve galleries of the living museum, and the seven hunts in each.
// Every gallery owns a palette, a wallpaper motif and a pool of exhibits;
// hunts reuse the pool with new seeds, new differences and a harder mode.

export const MODES = [
  { id: "classic",  name: "First Round",   diffs: 5,  seconds: 150, blurb: "Walk the gallery. Something is awake." },
  { id: "classic",  name: "Second Round",  diffs: 6,  seconds: 150, blurb: "It knows your footsteps now." },
  { id: "mirror",   name: "Mirror Round",  diffs: 6,  seconds: 170, blurb: "The right panel is reflected. Trust nothing." },
  { id: "memory",   name: "Memory Round",  diffs: 6,  seconds: 170, blurb: "Study the left panel, then the curtain falls." },
  { id: "blackout", name: "Blackout Round",diffs: 7,  seconds: 180, blurb: "The lights die. Your torch is the only witness." },
  { id: "classic",  name: "Curator's Round",diffs: 8, seconds: 180, blurb: "The curator swears nothing ever moves here." },
  { id: "grand",    name: "The Grand Blink",diffs: 10,seconds: 220, blurb: "Ten changes. One of them is watching you back." },
];

export const GALLERIES = [
  { name: "The Gilded Menagerie", keeper: "a lion portrait", wall: "#175e63", wall2: "#0f4449", trim: "#e8b64c", floor: "#5b3a24", rug: "#a63d40",
    pool: ["portrait","statue","vase","plant","lamp","clock","mask","crown","globe","teapot","book","chair"] },
  { name: "Hall of Tides", keeper: "a drowned captain", wall: "#1d4e6b", wall2: "#143a52", trim: "#d9c27a", floor: "#4a3220", rug: "#256d85",
    pool: ["ship","portrait","globe","lamp","vase","clock","mask","book","plant","teapot","statue","crown"] },
  { name: "The Clockwork Wing", keeper: "a brass owl", wall: "#4a3566", wall2: "#37254d", trim: "#e0a458", floor: "#3d2a1c", rug: "#6b4a8a",
    pool: ["clock","statue","lamp","globe","book","mask","vase","portrait","plant","sword","teapot","chair"] },
  { name: "Gallery of Masks", keeper: "the seventh mask", wall: "#6e2b3a", wall2: "#521f2c", trim: "#e8c476", floor: "#4a2c1e", rug: "#8a3b4d",
    pool: ["mask","portrait","statue","candle","vase","plant","crown","book","lamp","sword","teapot","chair"] },
  { name: "The Botanical Vault", keeper: "a sleeping gardener", wall: "#2c5e3f", wall2: "#1f4630", trim: "#d9c27a", floor: "#503722", rug: "#3f7d55",
    pool: ["plant","vase","portrait","statue","lamp","teapot","book","globe","mask","chair","clock","candle"] },
  { name: "Armoury of Echoes", keeper: "an empty helmet", wall: "#3d4457", wall2: "#2c3242", trim: "#c8b280", floor: "#40301f", rug: "#5a6478",
    pool: ["sword","statue","mask","crown","portrait","lamp","book","globe","vase","chair","clock","candle"] },
  { name: "The Porcelain Court", keeper: "a porcelain empress", wall: "#7a4a63", wall2: "#5d374c", trim: "#f0d9a8", floor: "#553a26", rug: "#a86a86",
    pool: ["teapot","vase","portrait","plant","lamp","crown","book","mask","chair","statue","candle","globe"] },
  { name: "Observatory Annex", keeper: "a star-chart lady", wall: "#232a5e", wall2: "#171d45", trim: "#e8b64c", floor: "#3a2c20", rug: "#37408a",
    pool: ["globe","clock","portrait","lamp","book","statue","mask","vase","plant","sword","candle","teapot"] },
  { name: "The Toy Attic", keeper: "a wind-up fox", wall: "#8a5a2b", wall2: "#6b4420", trim: "#f0d9a8", floor: "#5b3a24", rug: "#b07a3f",
    pool: ["chair","book","lamp","mask","plant","vase","clock","portrait","teapot","globe","crown","statue"] },
  { name: "Crypt of Kings", keeper: "the third king", wall: "#2e2a3d", wall2: "#201d2e", trim: "#c8a84c", floor: "#33281c", rug: "#4d4666",
    pool: ["crown","statue","sword","candle","portrait","mask","book","vase","lamp","globe","chair","teapot"] },
  { name: "The Sunroom", keeper: "a lady in yellow", wall: "#7d6a2f", wall2: "#5f5022", trim: "#f5e3ae", floor: "#5b4028", rug: "#a68a3f",
    pool: ["plant","portrait","chair","teapot","vase","lamp","book","mask","globe","clock","statue","candle"] },
  { name: "Vault of the First Blink", keeper: "whatever opened its eyes first", wall: "#12262b", wall2: "#0a1a1e", trim: "#7fe0c3", floor: "#2c2118", rug: "#1d4a4a",
    pool: ["portrait","mask","statue","candle","crown","sword","globe","clock","vase","lamp","book","plant"] },
];

export const HUNTS_PER_GALLERY = MODES.length;                 // 7
export const TOTAL_HUNTS = GALLERIES.length * HUNTS_PER_GALLERY; // 84
export const EXHIBITS_PER_SCENE = 16;
export const TOTAL_EXHIBIT_PLACEMENTS = TOTAL_HUNTS * EXHIBITS_PER_SCENE; // 1344 scene placements, seeded

export const DIFF_KINDS = [
  { id: "awake",  label: "It woke up" },
  { id: "vanish", label: "It vanished" },
  { id: "recolor",label: "Its colour changed" },
  { id: "swap",   label: "It was swapped" },
  { id: "grow",   label: "It grew" },
  { id: "flip",   label: "It turned around" },
  { id: "tilt",   label: "It tilted" },
  { id: "slide",  label: "It slid sideways" },
];

export const RANKS = [
  "Night Intern", "Torch Bearer", "Gallery Walker", "Blink Spotter",
  "Keeper of Rounds", "Senior Night Guard", "Curator of the Awake", "The One It Blinks For",
];
