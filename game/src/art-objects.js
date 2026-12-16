// Hand-drawn vector exhibits. Every kind is drawn from primitives so a
// difference (recolour, flip, tilt, grow, wake) is a parameter change,
// never a different picture. `v` is the variant: {c: colour index,
// awake: eyes open, flip: -1, tilt: radians, scale: number}.

const PALETTES = {
  portrait: ["#c96f4a", "#7a9e7e", "#5b7fa6", "#b0526b", "#c9a44a"],
  statue:   ["#cfd4d8", "#b8c4c9", "#d8cfc0", "#aebfc4", "#c9c2d4"],
  vase:     ["#3f7d9e", "#a63d40", "#3f7d55", "#7a4a9e", "#c9852b"],
  plant:    ["#3f8a4d", "#57a05a", "#2c6e4f", "#7ab648", "#3f7d6e"],
  lamp:     ["#e8b64c", "#e07a4a", "#7fe0c3", "#e8e0b0", "#c96f8a"],
  clock:    ["#8a5a2b", "#5b4a8a", "#2b6e7d", "#8a2b3a", "#4a6e2b"],
  mask:     ["#e8e0d0", "#c96f4a", "#7fe0c3", "#e8b64c", "#b0526b"],
  crown:    ["#e8b64c", "#d9a83f", "#f0c95e", "#c9852b", "#e8d47a"],
  globe:    ["#3f7d9e", "#2b6e8a", "#4a9e7d", "#5b7fa6", "#2b8a7d"],
  teapot:   ["#d8d0c0", "#a63d40", "#3f7d9e", "#e8b64c", "#7a4a9e"],
  book:     ["#a63d40", "#2b6e7d", "#3f7d55", "#7a4a9e", "#c9852b"],
  sword:    ["#cfd4d8", "#b8c4c9", "#e8e0d0", "#aebfc4", "#d8cfc0"],
  ship:     ["#8a5a2b", "#6e4420", "#a63d40", "#2b6e7d", "#5b4a8a"],
  chair:    ["#7a4a63", "#2b6e7d", "#a63d40", "#3f7d55", "#8a5a2b"],
  candle:   ["#f0e6d0", "#e8d9b8", "#f5ead2", "#e0cfa8", "#efe2c8"],
};

export function colourFor(kind, index) {
  const list = PALETTES[kind] || PALETTES.vase;
  return list[((index % list.length) + list.length) % list.length];
}


// --- Painterly shading helpers -------------------------------------------
// Champion illustration is modelled form, not flat fill: every main shape
// gets a warm-light / cool-shade gradient derived from its own colour, so
// a recolour difference stays exactly as visible as before (same ramp,
// new hue) and both panels shade identically.
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return `rgb(${r|0},${g|0},${b|0})`;
}
// Vertical form gradient: lit top-left, core colour, deep shade at base.
function vg(ctx, s, col, top = -0.55, bot = 0.55) {
  const g = ctx.createLinearGradient(-s * 0.35, s * top, s * 0.3, s * bot);
  g.addColorStop(0, shade(col, 0.38));
  g.addColorStop(0.38, shade(col, 0.10));
  g.addColorStop(0.72, col);
  g.addColorStop(1, shade(col, -0.34));
  return g;
}
// Radial form gradient for round bodies (vase, globe, teapot, mask...).
function rg(ctx, s, col, cx = -0.14, cy = -0.18, r = 0.62) {
  const g = ctx.createRadialGradient(s * cx, s * cy, s * 0.04, 0, 0, s * r);
  g.addColorStop(0, shade(col, 0.42));
  g.addColorStop(0.45, shade(col, 0.08));
  g.addColorStop(0.82, col);
  g.addColorStop(1, shade(col, -0.36));
  return g;
}
// Skin / cloth / metal convenience ramps.
const SKIN = (ctx, s) => rg(ctx, s, "#eec39c", -0.08, -0.2, 0.34);
const GOLDG = (ctx, s) => vg(ctx, s, "#d9a83f");
const WOODG = (ctx, s, c = "#6e4a2a") => vg(ctx, s, c);

function eyes(ctx, x, y, gap, r, awake, lookX) {
  for (const s of [-1, 1]) {
    const ex = x + s * gap;
    if (awake) {
      ctx.save(); ctx.shadowColor = "rgba(255,215,94,0.9)"; ctx.shadowBlur = r * 1.4;
      ctx.fillStyle = "rgba(255,215,94,0.35)"; ctx.beginPath(); ctx.ellipse(ex, y, r * 1.45, r * 1.15, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Raised brow: the awake tell at thumbnail size.
      ctx.strokeStyle = "#2b2118"; ctx.lineWidth = Math.max(2, r * 0.3); ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(ex, y - r * 0.55, r * 0.95, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = "#fff8e6";
      ctx.beginPath(); ctx.ellipse(ex, y, r * 1.25, r, 0, 0, Math.PI * 2); ctx.fill();
      const iris = ctx.createRadialGradient(ex + lookX * r * 0.45 - r * 0.15, y - r * 0.18, r * 0.05,
        ex + lookX * r * 0.45, y, r * 0.55);
      iris.addColorStop(0, "#7a4a22"); iris.addColorStop(0.55, "#2b1a10"); iris.addColorStop(1, "#120c08");
      ctx.fillStyle = iris;
      ctx.beginPath(); ctx.arc(ex + lookX * r * 0.45, y, r * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd75e";
      ctx.beginPath(); ctx.arc(ex + lookX * r * 0.45, y, r * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.beginPath(); ctx.arc(ex + lookX * r * 0.45 - r * 0.22, y - r * 0.3, r * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#241610"; ctx.lineWidth = Math.max(2, r * 0.34); ctx.lineCap = "round";
      ctx.beginPath(); ctx.ellipse(ex, y, r * 1.25, r, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
    } else {
      ctx.strokeStyle = "#2b2118"; ctx.lineWidth = Math.max(2, r * 0.32); ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(ex, y - r * 0.25, r * 0.8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
  }
}

function outline(ctx, w) { ctx.strokeStyle = "rgba(34,20,12,0.62)"; ctx.lineWidth = w; ctx.lineJoin = "round"; ctx.lineCap = "round"; }

const DRAW = {
  portrait(ctx, s, col, v, lookX) {
    ctx.fillStyle = "#3a2a18"; ctx.fillRect(-s * 0.42, -s * 0.55, s * 0.84, s * 1.1);
    ctx.fillStyle = GOLDG(ctx, s); ctx.fillRect(-s * 0.38, -s * 0.51, s * 0.76, s * 1.02);
    ctx.fillStyle = rg(ctx, s, col, 0, -0.22, 0.72); ctx.fillRect(-s * 0.33, -s * 0.46, s * 0.66, s * 0.92);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SKIN(ctx, s);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.17, s * 0.21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = vg(ctx, s, "#4a3220", -0.42, -0.05);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.28, s * 0.2, s * 0.13, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-s * 0.17, -s * 0.1, s * 0.055, s * 0.17, 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.17, -s * 0.1, s * 0.055, s * 0.17, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = vg(ctx, s, "#31435c", 0.05, 0.5);
    ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.46); ctx.quadraticCurveTo(0, s * 0.05, s * 0.2, s * 0.46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8b64c"; ctx.beginPath(); ctx.arc(0, s * 0.22, s * 0.045, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, 0, -s * 0.14, s * 0.08, v.awake ? s * 0.055 : s * 0.038, v.awake, lookX);
    ctx.strokeStyle = "#8a4a3a"; ctx.lineWidth = s * 0.02; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, s * 0.0, s * 0.055, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  },
  statue(ctx, s, col, v, lookX) {
    ctx.fillStyle = "#6b6257"; ctx.fillRect(-s * 0.3, s * 0.34, s * 0.6, s * 0.16);
    ctx.fillStyle = "#8a8074"; ctx.fillRect(-s * 0.24, s * 0.2, s * 0.48, s * 0.16);
    ctx.fillStyle = vg(ctx, s, col, -0.55, 0.3);
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.22); ctx.quadraticCurveTo(-s * 0.26, -s * 0.15, -s * 0.1, -s * 0.28);
    ctx.lineTo(s * 0.1, -s * 0.28); ctx.quadraticCurveTo(s * 0.26, -s * 0.15, s * 0.2, s * 0.22);
    ctx.closePath(); ctx.fill(); outline(ctx, s * 0.02); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.34, s * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.4, s * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    ctx.beginPath(); ctx.ellipse(-s * 0.06, -s * 0.02, s * 0.07, s * 0.2, 0.2, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, 0, -s * 0.42, s * 0.065, v.awake ? s * 0.05 : s * 0.032, v.awake, lookX);
  },
  vase(ctx, s, col, v) {
    ctx.fillStyle = rg(ctx, s, col, -0.12, -0.05, 0.55);
    ctx.beginPath();
    ctx.moveTo(-s * 0.12, -s * 0.42); ctx.lineTo(s * 0.12, -s * 0.42);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.2, s * 0.26, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.34, s * 0.3, s * 0.16, s * 0.44);
    ctx.lineTo(-s * 0.16, s * 0.44);
    ctx.quadraticCurveTo(-s * 0.34, s * 0.3, -s * 0.26, -s * 0.05);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.2, -s * 0.12, -s * 0.42);
    ctx.closePath(); ctx.fill(); outline(ctx, s * 0.022); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * s * 0.13, s * 0.12, s * 0.04, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#e8b64c"; ctx.fillRect(-s * 0.2, s * 0.28, s * 0.4, s * 0.05);
    if (v.awake) eyes(ctx, 0, -s * 0.08, s * 0.09, s * 0.04, true, 0);
  },
  plant(ctx, s, col, v) {
    ctx.fillStyle = vg(ctx, s, "#a65a35", 0.05, 0.5);
    ctx.beginPath(); ctx.moveTo(-s * 0.24, s * 0.12); ctx.lineTo(s * 0.24, s * 0.12);
    ctx.lineTo(s * 0.17, s * 0.46); ctx.lineTo(-s * 0.17, s * 0.46); ctx.closePath(); ctx.fill();
    outline(ctx, s * 0.02); ctx.stroke();
    ctx.fillStyle = vg(ctx, s, "#c96f4a", 0.0, 0.16); ctx.fillRect(-s * 0.27, s * 0.02, s * 0.54, s * 0.12);
    ctx.strokeStyle = "#2c5e3f"; ctx.lineWidth = s * 0.045; ctx.lineCap = "round";
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      ctx.beginPath(); ctx.moveTo(0, s * 0.05);
      ctx.quadraticCurveTo(Math.sin(a) * s * 0.3, -s * 0.25, Math.sin(a) * s * 0.42, -s * (0.42 - Math.abs(a) * 0.18));
      ctx.stroke();
      ctx.fillStyle = rg(ctx, s, col, Math.sin(a) * 0.36, -0.42, 0.3);
      ctx.beginPath();
      ctx.ellipse(Math.sin(a) * s * 0.42, -s * (0.42 - Math.abs(a) * 0.18), s * 0.13, s * 0.07, a, 0, Math.PI * 2);
      ctx.fill();
    }
    if (v.awake) eyes(ctx, 0, s * 0.28, s * 0.09, s * 0.04, true, 0);
  },
  lamp(ctx, s, col, v) {
    const glow = ctx.createRadialGradient(0, -s * 0.2, s * 0.05, 0, -s * 0.2, s * 0.62);
    glow.addColorStop(0, "rgba(255,214,110,0.5)"); glow.addColorStop(1, "rgba(255,214,110,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.05); ctx.lineTo(0, s * 0.42); ctx.stroke();
    ctx.fillStyle = "#3a2a18"; ctx.fillRect(-s * 0.2, s * 0.42, s * 0.4, s * 0.07);
    ctx.fillStyle = vg(ctx, s, col, -0.46, 0.02);
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.02); ctx.lineTo(-s * 0.17, -s * 0.44);
    ctx.lineTo(s * 0.17, -s * 0.44); ctx.lineTo(s * 0.3, -s * 0.02); ctx.closePath(); ctx.fill();
    outline(ctx, s * 0.02); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(-s * 0.3, -s * 0.08, s * 0.6, s * 0.05);
    if (v.awake) eyes(ctx, 0, -s * 0.22, s * 0.1, s * 0.042, true, 0);
  },
  clock(ctx, s, col, v) {
    ctx.fillStyle = vg(ctx, s, col); ctx.fillRect(-s * 0.26, -s * 0.5, s * 0.52, s * 1.0);
    outline(ctx, s * 0.025); ctx.strokeRect(-s * 0.26, -s * 0.5, s * 0.52, s * 1.0);
    ctx.fillStyle = rg(ctx, s, "#f5ead2", -0.06, -0.34, 0.3); ctx.beginPath(); ctx.arc(0, -s * 0.26, s * 0.19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = s * 0.035; ctx.stroke();
    ctx.strokeStyle = "#2b2118"; ctx.lineWidth = s * 0.03; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -s * 0.26); ctx.lineTo(s * 0.09, -s * 0.36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.26); ctx.lineTo(-s * 0.12, -s * 0.2); ctx.stroke();
    ctx.strokeStyle = "rgba(245,234,210,0.8)"; ctx.lineWidth = s * 0.02;
    ctx.strokeRect(-s * 0.16, -s * 0.02, s * 0.32, s * 0.42);
    ctx.fillStyle = "#e8b64c"; ctx.beginPath(); ctx.arc(0, s * 0.3, s * 0.085, 0, Math.PI * 2); ctx.fill();
    if (v.awake) eyes(ctx, 0, s * 0.12, s * 0.08, s * 0.036, true, 0);
  },
  mask(ctx, s, col, v, lookX) {
    ctx.fillStyle = rg(ctx, s, col, -0.12, -0.2, 0.58);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.44, 0, 0, Math.PI * 2); ctx.fill();
    outline(ctx, s * 0.025); ctx.stroke();
    ctx.fillStyle = vg(ctx, s, "#a63d40", -0.48, -0.2);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.34, s * 0.3, s * 0.13, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8b64c"; ctx.beginPath(); ctx.arc(0, -s * 0.42, s * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(166,61,64,0.55)";
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * s * 0.18, s * 0.08, s * 0.07, 0, Math.PI * 2); ctx.fill(); }
    eyes(ctx, 0, -s * 0.12, s * 0.13, v.awake ? s * 0.078 : s * 0.055, v.awake, lookX);
    ctx.strokeStyle = "#8a2b3a"; ctx.lineWidth = s * 0.035; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, s * 0.14, s * 0.11, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  },
  crown(ctx, s, col, v) {
    ctx.fillStyle = "#7a2b3a"; ctx.beginPath(); ctx.ellipse(0, s * 0.34, s * 0.34, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = vg(ctx, s, col, -0.36, 0.3);
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, s * 0.28); ctx.lineTo(-s * 0.36, -s * 0.18); ctx.lineTo(-s * 0.18, s * 0.02);
    ctx.lineTo(0, -s * 0.34); ctx.lineTo(s * 0.18, s * 0.02); ctx.lineTo(s * 0.36, -s * 0.18);
    ctx.lineTo(s * 0.36, s * 0.28); ctx.closePath(); ctx.fill();
    outline(ctx, s * 0.025); ctx.stroke();
    const gems = ["#c93a4a", "#3a7dc9", "#3ac97d"];
    gems.forEach((g, i) => { ctx.fillStyle = g; ctx.beginPath(); ctx.arc((i - 1) * s * 0.2, s * 0.14, s * 0.055, 0, Math.PI * 2); ctx.fill(); });
    if (v.awake) eyes(ctx, 0, -s * 0.02, s * 0.13, s * 0.045, true, 0);
  },
  globe(ctx, s, col, v) {
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(0, s * 0.2); ctx.lineTo(0, s * 0.44); ctx.stroke();
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-s * 0.24, s * 0.44, s * 0.48, s * 0.07);
    ctx.fillStyle = rg(ctx, s, col, -0.14, -0.24, 0.5); ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.34, 0, Math.PI * 2); ctx.fill();
    outline(ctx, s * 0.022); ctx.stroke();
    ctx.fillStyle = "#7ab648";
    ctx.beginPath(); ctx.ellipse(-s * 0.14, -s * 0.2, s * 0.14, s * 0.1, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.16, s * 0.05, s * 0.12, s * 0.15, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = s * 0.018;
    ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s * 0.34, s * 0.13, 0, 0, Math.PI * 2); ctx.stroke();
    if (v.awake) eyes(ctx, 0, -s * 0.08, s * 0.12, s * 0.045, true, 0);
  },
  teapot(ctx, s, col, v) {
    ctx.fillStyle = rg(ctx, s, col, -0.14, -0.08, 0.5);
    ctx.beginPath(); ctx.ellipse(0, s * 0.08, s * 0.32, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    outline(ctx, s * 0.022); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.02); ctx.quadraticCurveTo(-s * 0.52, -s * 0.18, -s * 0.44, -s * 0.3);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.2, -s * 0.24, -s * 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = s * 0.07;
    ctx.beginPath(); ctx.arc(s * 0.36, s * 0.05, s * 0.16, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
    ctx.fillStyle = "#3a2a18"; ctx.beginPath(); ctx.arc(0, -s * 0.22, s * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * s * 0.15, s * 0.18, s * 0.035, 0, Math.PI * 2); ctx.fill(); }
    if (v.awake) eyes(ctx, 0, -s * 0.02, s * 0.11, s * 0.042, true, 0);
  },
  book(ctx, s, col, v) {
    const cols = [col, "#2b6e7d", "#c9852b"];
    cols.forEach((c, i) => {
      ctx.fillStyle = vg(ctx, s, c, 0.34 - i * 0.17, 0.5 - i * 0.17);
      const y = s * 0.34 - i * s * 0.17, w = s * (0.62 - i * 0.07);
      ctx.fillRect(-w / 2, y - s * 0.15, w, s * 0.15);
      outline(ctx, s * 0.02); ctx.strokeRect(-w / 2, y - s * 0.15, w, s * 0.15);
      ctx.fillStyle = "#f5ead2"; ctx.fillRect(-w / 2 + s * 0.05, y - s * 0.12, w - s * 0.1, s * 0.09);
    });
    ctx.fillStyle = "#e8b64c"; ctx.beginPath(); ctx.arc(0, -s * 0.34, s * 0.07, 0, Math.PI * 2); ctx.fill();
    if (v.awake) eyes(ctx, 0, s * 0.05, s * 0.11, s * 0.04, true, 0);
  },
  sword(ctx, s, col, v) {
    ctx.save(); ctx.rotate(0.5);
    ctx.fillStyle = vg(ctx, s, col, -0.55, 0.25);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(s * 0.07, -s * 0.3);
    ctx.lineTo(s * 0.07, s * 0.22); ctx.lineTo(-s * 0.07, s * 0.22); ctx.lineTo(-s * 0.07, -s * 0.3);
    ctx.closePath(); ctx.fill(); outline(ctx, s * 0.02); ctx.stroke();
    ctx.fillStyle = "#e8b64c"; ctx.fillRect(-s * 0.24, s * 0.22, s * 0.48, s * 0.07);
    ctx.fillStyle = "#5b3a24"; ctx.fillRect(-s * 0.05, s * 0.29, s * 0.1, s * 0.2);
    ctx.fillStyle = "#c93a4a"; ctx.beginPath(); ctx.arc(0, s * 0.54, s * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (v.awake) eyes(ctx, 0, -s * 0.1, s * 0.1, s * 0.04, true, 0);
  },
  ship(ctx, s, col, v) {
    ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = s * 0.035;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(0, s * 0.18); ctx.stroke();
    ctx.fillStyle = vg(ctx, s, "#f5ead2", -0.5, 0.0);
    ctx.beginPath(); ctx.moveTo(s * 0.04, -s * 0.48); ctx.lineTo(s * 0.34, -s * 0.05); ctx.lineTo(s * 0.04, -s * 0.05); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.04, -s * 0.4); ctx.lineTo(-s * 0.3, -s * 0.05); ctx.lineTo(-s * 0.04, -s * 0.05); ctx.closePath(); ctx.fill();
    outline(ctx, s * 0.018); ctx.stroke();
    ctx.fillStyle = "#c93a4a";
    ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(s * 0.18, -s * 0.44); ctx.lineTo(0, -s * 0.38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = vg(ctx, s, col, 0.14, 0.46);
    ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.16); ctx.lineTo(s * 0.42, s * 0.16);
    ctx.lineTo(s * 0.28, s * 0.44); ctx.lineTo(-s * 0.28, s * 0.44); ctx.closePath(); ctx.fill();
    outline(ctx, s * 0.022); ctx.stroke();
    ctx.fillStyle = "#e8b64c";
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * s * 0.14, s * 0.29, s * 0.032, 0, Math.PI * 2); ctx.fill(); }
    if (v.awake) eyes(ctx, 0, -s * 0.2, s * 0.1, s * 0.04, true, 0);
  },
  chair(ctx, s, col, v) {
    ctx.fillStyle = vg(ctx, s, col, -0.55, 0.16);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.28, s * 0.28, s * 0.3, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.42);
    outline(ctx, s * 0.022); ctx.strokeRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.42);
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(-s * 0.28, s * 0.02, s * 0.56, s * 0.12);
    ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = s * 0.055; ctx.lineCap = "round";
    for (const q of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(q * s * 0.22, s * 0.14); ctx.lineTo(q * s * 0.26, s * 0.48); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(q * s * 0.3, -s * 0.05); ctx.quadraticCurveTo(q * s * 0.42, s * 0.08, q * s * 0.34, s * 0.16); ctx.stroke();
    }
    if (v.awake) eyes(ctx, 0, -s * 0.22, s * 0.1, s * 0.04, true, 0);
  },
  candle(ctx, s, col, v) {
    ctx.fillStyle = "#8a6a2b"; ctx.beginPath(); ctx.ellipse(0, s * 0.44, s * 0.3, s * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = vg(ctx, s, col, -0.1, 0.44); ctx.fillRect(-s * 0.13, -s * 0.08, s * 0.26, s * 0.5);
    outline(ctx, s * 0.02); ctx.strokeRect(-s * 0.13, -s * 0.08, s * 0.26, s * 0.5);
    const glow = ctx.createRadialGradient(0, -s * 0.3, s * 0.03, 0, -s * 0.3, s * 0.55);
    glow.addColorStop(0, "rgba(255,190,80,0.55)"); glow.addColorStop(1, "rgba(255,190,80,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -s * 0.3, s * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath(); ctx.moveTo(0, -s * 0.52);
    ctx.quadraticCurveTo(s * 0.13, -s * 0.28, 0, -s * 0.12);
    ctx.quadraticCurveTo(-s * 0.13, -s * 0.28, 0, -s * 0.52); ctx.fill();
    ctx.fillStyle = "#fff3c9";
    ctx.beginPath(); ctx.ellipse(0, -s * 0.24, s * 0.045, s * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    if (v.awake) eyes(ctx, 0, s * 0.14, s * 0.07, s * 0.034, true, 0);
  },
};

export const EXHIBIT_KINDS = Object.keys(DRAW);

// Hand-painted finish layer: champion scenes read as illustration, not
// flat vector. Deterministic per-kind detail (hair strands, cracks, veins,
// tufting, rigging…) plus a shared light/shade/brush pass. Drawn inside
// the exhibit transform, so flip/tilt/grow differences stay exact and no
// uncounted difference can appear.
function detail(ctx, kind, s) {
  ctx.lineCap = "round";
  const ink = "rgba(30,20,12,0.45)", hi = "rgba(255,246,220,0.55)";
  if (kind === "portrait") {
    ctx.strokeStyle = "rgba(40,26,16,0.7)"; ctx.lineWidth = s * 0.018;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * s * 0.045, -s * 0.3, s * 0.09, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke(); }
    ctx.fillStyle = "rgba(220,120,110,0.4)";
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * s * 0.11, -s * 0.04, s * 0.04, 0, Math.PI * 2); ctx.fill(); }
    // Modelled face: nose shadow + highlight, lips, chin shade, ear, neck.
    ctx.strokeStyle = "rgba(150,95,60,0.65)"; ctx.lineWidth = s * 0.016;
    ctx.beginPath(); ctx.moveTo(s * 0.012, -s * 0.1); ctx.quadraticCurveTo(s * 0.035, -s * 0.03, 0, -s * 0.015); ctx.stroke();
    ctx.fillStyle = "rgba(176,82,92,0.85)";
    ctx.beginPath(); ctx.ellipse(0, s * 0.035, s * 0.045, s * 0.018, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(160,105,70,0.35)";
    ctx.beginPath(); ctx.ellipse(0, s * 0.1, s * 0.07, s * 0.035, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = "rgba(255,235,200,0.5)"; ctx.lineWidth = s * 0.014;
    ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.16, s * 0.09, Math.PI * 0.9, Math.PI * 1.5); ctx.stroke();
    // Clothing folds.
    ctx.strokeStyle = "rgba(10,16,28,0.5)"; ctx.lineWidth = s * 0.018;
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q * s * 0.06, s * 0.16);
      ctx.quadraticCurveTo(q * s * 0.13, s * 0.3, q * s * 0.11, s * 0.45); ctx.stroke(); }
    // Painted backdrop: distant hills + moon inside the portrait.
    ctx.fillStyle = "rgba(255,246,210,0.8)";
    ctx.beginPath(); ctx.arc(s * 0.22, -s * 0.36, s * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(20,34,30,0.4)";
    ctx.beginPath(); ctx.moveTo(-s * 0.33, s * 0.46); ctx.lineTo(-s * 0.18, s * 0.18);
    ctx.lineTo(-s * 0.05, s * 0.46); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.33, s * 0.46); ctx.lineTo(s * 0.2, s * 0.22);
    ctx.lineTo(s * 0.08, s * 0.46); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = hi; ctx.lineWidth = s * 0.02;
    ctx.beginPath(); ctx.moveTo(-s * 0.09, s * 0.12); ctx.lineTo(0, s * 0.24); ctx.lineTo(s * 0.09, s * 0.12); ctx.stroke();
    // Earrings, hair bun + wave strands, dress pattern: a painted lady,
    // not an icon. Deterministic, identical in both panels.
    ctx.fillStyle = "#ffd75e";
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * s * 0.175, s * 0.02, s * 0.028, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(q * s * 0.175, s * 0.075, s * 0.02, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = vg(ctx, s, "#4a3220", -0.5, -0.3);
    ctx.beginPath(); ctx.arc(0, -s * 0.42, s * 0.085, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(20,12,6,0.55)"; ctx.lineWidth = s * 0.014;
    for (let i = -3; i <= 3; i++) { ctx.beginPath();
      ctx.moveTo(i * s * 0.05, -s * 0.4);
      ctx.quadraticCurveTo(i * s * 0.075, -s * 0.2, i * s * 0.06, -s * 0.02); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,215,94,0.75)";
    for (let r = 0; r < 3; r++) for (let c = -2; c <= 2; c++) {
      ctx.beginPath(); ctx.arc(c * s * 0.07, s * (0.26 + r * 0.09), s * 0.016, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = "rgba(255,240,210,0.8)"; ctx.lineWidth = s * 0.02;
    ctx.beginPath(); ctx.moveTo(-s * 0.13, s * 0.14); ctx.quadraticCurveTo(0, s * 0.24, s * 0.13, s * 0.14); ctx.stroke();
    ctx.fillStyle = "#e8b64c";
    for (const [cx, cy] of [[-0.38,-0.51],[0.38,-0.51],[-0.38,0.51],[0.38,0.51]]) {
      ctx.beginPath(); ctx.arc(cx * s, cy * s, s * 0.035, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === "statue") {
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.016;
    ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.2); ctx.lineTo(s * 0.02, -s * 0.05); ctx.lineTo(-s * 0.04, s * 0.1); ctx.stroke();
    ctx.strokeStyle = "#5e7d4a"; ctx.lineWidth = s * 0.03;
    for (let i = 0; i < 6; i++) { const a = Math.PI * (1.1 + i * 0.16);
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * s * 0.16, -s * 0.4 + Math.sin(a) * s * 0.13, s * 0.045, s * 0.02, a, 0, Math.PI * 2); ctx.stroke(); }
    ctx.strokeStyle = "rgba(70,80,90,0.5)"; ctx.lineWidth = s * 0.02;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.07, -s * 0.24);
      ctx.quadraticCurveTo(i * s * 0.1, s * 0.0, i * s * 0.08, s * 0.2); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = s * 0.016;
    ctx.beginPath(); ctx.arc(-s * 0.05, -s * 0.44, s * 0.12, Math.PI * 0.9, Math.PI * 1.6); ctx.stroke();
    ctx.fillStyle = "rgba(90,120,80,0.35)";
    ctx.beginPath(); ctx.ellipse(s * 0.12, s * 0.14, s * 0.09, s * 0.05, 0.4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "vase") {
    ctx.strokeStyle = hi; ctx.lineWidth = s * 0.02;
    for (const yy of [-0.28, 0.02, 0.36]) { ctx.beginPath(); ctx.moveTo(-s * 0.2, s * yy); ctx.quadraticCurveTo(0, s * (yy + 0.06), s * 0.2, s * yy); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,220,150,0.9)";
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * s * 0.1, -s * 0.14, s * 0.022, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === "plant") {
    ctx.strokeStyle = "rgba(20,60,35,0.6)"; ctx.lineWidth = s * 0.014;
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * s * 0.32, -s * (0.36 - Math.abs(a) * 0.16));
      ctx.lineTo(Math.sin(a) * s * 0.48, -s * (0.46 - Math.abs(a) * 0.2)); ctx.stroke();
    }
    ctx.fillStyle = "#e87a9a";
    for (const [fx, fy] of [[-0.3,-0.3],[0.28,-0.38],[0.05,-0.5]]) {
      for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2;
        ctx.beginPath(); ctx.arc((fx + Math.cos(a) * 0.035) * s, (fy + Math.sin(a) * 0.035) * s, s * 0.03, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#ffd75e"; ctx.beginPath(); ctx.arc(fx * s, fy * s, s * 0.025, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#e87a9a";
    }
  } else if (kind === "lamp") {
    ctx.strokeStyle = "rgba(120,70,20,0.65)"; ctx.lineWidth = s * 0.018;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.07, -s * 0.42); ctx.lineTo(i * s * 0.09, -s * 0.04); ctx.stroke(); }
    ctx.fillStyle = "#e8b64c";
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.arc(i * s * 0.065, s * 0.03, s * 0.02, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === "clock") {
    ctx.fillStyle = ink;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.sin(a) * s * 0.155, -s * 0.26 - Math.cos(a) * s * 0.155, s * 0.012, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = s * 0.02;
    ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.5); ctx.quadraticCurveTo(0, -s * 0.62, s * 0.2, -s * 0.5); ctx.stroke();
  } else if (kind === "mask") {
    ctx.strokeStyle = "rgba(90,40,60,0.55)"; ctx.lineWidth = s * 0.016;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * s * 0.09, -s * 0.3, s * 0.07, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.fillStyle = "#3a7d6e";
    for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * s * 0.26, -s * 0.42); ctx.rotate(q * 0.5);
      ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.045, s * 0.16, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = hi;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * s * 0.08, s * 0.3, s * 0.018, 0, Math.PI * 2); ctx.fill(); }
    // Gold filigree swirls + nose bridge shading: theatre-mask modelling.
    ctx.strokeStyle = "rgba(201,150,60,0.85)"; ctx.lineWidth = s * 0.02;
    for (const q of [-1, 1]) {
      ctx.beginPath(); ctx.arc(q * s * 0.19, -s * 0.24, s * 0.07, Math.PI * 0.2, Math.PI * 1.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(q * s * 0.2, s * 0.22, s * 0.055, Math.PI * 1.2, Math.PI * 2.6); ctx.stroke();
      ctx.strokeStyle = "rgba(120,70,40,0.45)";
      ctx.beginPath(); ctx.moveTo(q * s * 0.03, -s * 0.08); ctx.quadraticCurveTo(q * s * 0.055, s * 0.04, q * s * 0.02, s * 0.08); ctx.stroke();
      ctx.strokeStyle = "rgba(201,150,60,0.85)";
    }
    ctx.fillStyle = "rgba(176,82,92,0.9)";
    ctx.beginPath(); ctx.ellipse(0, s * 0.2, s * 0.07, s * 0.026, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "crown") {
    ctx.fillStyle = "rgba(255,248,220,0.9)";
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.arc(i * s * 0.08, s * 0.24, s * 0.02, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = hi; ctx.lineWidth = s * 0.02;
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.2); ctx.lineTo(-s * 0.3, -s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 0.16); ctx.lineTo(0, -s * 0.26); ctx.stroke();
  } else if (kind === "globe") {
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = s * 0.014;
    for (const f of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s * 0.34 * Math.cos(f), s * 0.34, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.strokeStyle = "#c9a44a"; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.38, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
  } else if (kind === "teapot") {
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = s * 0.025;
    for (const dx of [-0.06, 0.06]) { ctx.beginPath(); ctx.moveTo(dx * s, -s * 0.3);
      ctx.quadraticCurveTo((dx + 0.05) * s, -s * 0.42, dx * s, -s * 0.52); ctx.stroke(); }
    ctx.strokeStyle = "rgba(160,60,70,0.6)"; ctx.lineWidth = s * 0.018;
    ctx.beginPath(); ctx.moveTo(-s * 0.28, s * 0.24); ctx.quadraticCurveTo(0, s * 0.32, s * 0.28, s * 0.24); ctx.stroke();
  } else if (kind === "book") {
    ctx.fillStyle = "rgba(60,40,20,0.7)";
    for (let i = 0; i < 3; i++) ctx.fillRect(-s * 0.18, s * (0.22 - i * 0.17), s * 0.36, s * 0.025);
    ctx.fillStyle = "#c93a4a"; ctx.fillRect(s * 0.14, -s * 0.18, s * 0.05, s * 0.3);
  } else if (kind === "sword") {
    ctx.save(); ctx.rotate(0.5);
    ctx.strokeStyle = "rgba(90,110,130,0.8)"; ctx.lineWidth = s * 0.018;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.48); ctx.lineTo(0, s * 0.2); ctx.stroke();
    ctx.fillStyle = hi; ctx.beginPath(); ctx.arc(-s * 0.03, -s * 0.3, s * 0.02, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (kind === "ship") {
    ctx.strokeStyle = "rgba(60,40,20,0.55)"; ctx.lineWidth = s * 0.013;
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(q * s * 0.4, s * 0.16); ctx.stroke(); }
    ctx.strokeStyle = "rgba(120,200,220,0.7)"; ctx.lineWidth = s * 0.03;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * s * 0.17, s * 0.5, s * 0.08, Math.PI, Math.PI * 2); ctx.stroke(); }
  } else if (kind === "chair") {
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) {
      ctx.beginPath(); ctx.arc(c * s * 0.15, -s * 0.32 + r * s * 0.17, s * 0.022, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = hi; ctx.lineWidth = s * 0.018;
    ctx.beginPath(); ctx.moveTo(-s * 0.28, -s * 0.05); ctx.lineTo(s * 0.28, -s * 0.05); ctx.stroke();
  } else if (kind === "candle") {
    ctx.fillStyle = "rgba(255,250,235,0.95)";
    for (const [dx, len] of [[-0.1, 0.2], [0.02, 0.3], [0.11, 0.14]]) {
      ctx.beginPath(); ctx.ellipse(dx * s, s * (-0.02 + len / 2), s * 0.028, s * len / 2, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // Shared painterly finish: cross-hatch shade lower-right, warm rim
  // light upper-left, impasto dabs. Deterministic by kind only, so the
  // same exhibit is pixel-identical in both panels (awake eyes aside)
  // and no uncounted difference can appear. Low alpha keeps colours fair.
  const seed = kind.length * 7 + kind.charCodeAt(0);
  ctx.strokeStyle = "rgba(24,16,34,0.13)"; ctx.lineWidth = s * 0.022;
  for (let i = 0; i < 7; i++) {
    const hx = s * (0.08 + i * 0.055), hy = s * (0.34 - i * 0.045);
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + s * 0.13, hy - s * 0.1); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,238,196,0.30)"; ctx.lineWidth = s * 0.028;
  ctx.beginPath(); ctx.arc(0, 0, s * 0.47, Math.PI * 0.95, Math.PI * 1.45); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const bx = ((seed + i * 37) % 64 - 32) / 100 * s, by = ((seed + i * 53) % 76 - 38) / 100 * s;
    ctx.strokeStyle = i % 2 ? "rgba(255,246,220,0.14)" : "rgba(20,14,30,0.12)";
    ctx.lineWidth = s * (0.02 + (i % 3) * 0.008);
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + s * 0.07, by - s * 0.03, bx + s * 0.14, by - s * 0.015); ctx.stroke();
  }
}

// Painterly raster exhibits (generated gouache sprites, disclosed in
// README): same sprite both panels, variant = hue grade / flip / tilt /
// grow / awake eyes, so every difference stays a fair parameter change.
// Procedural painter remains as instant fallback while sprites load.
const SPRITES = {};
// Three painted designs per kind (original + two alternates): the seeded
// style is identical in both panels, so design variety never becomes an
// uncounted difference; only the counted parameter changes differ.
for (const k of Object.keys(PALETTES)) {
  SPRITES[k] = ["", "-b", "-c"].map((suffix) => {
    const im = new Image(); im.src = `assets/exhibits/${k}${suffix}.png`; return im;
  });
}
const EYE_AT = { portrait:[0,-0.30], statue:[0,-0.34], vase:[0,-0.05], plant:[0,-0.18], lamp:[0,-0.28],
  clock:[0,-0.22], mask:[0,-0.02], crown:[0,0.02], globe:[0,-0.12], teapot:[0,-0.02], book:[0,-0.08],
  chair:[0,-0.22], ship:[0,-0.18], sword:[0,-0.30], candle:[0,-0.12] };
export function drawExhibit(ctx, kind, x, y, size, variant, lookX = 0) {
  const v = variant || { c: 0, awake: false, flip: 1, tilt: 0, scale: 1 };
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(v.tilt || 0);
  ctx.scale((v.flip || 1) * (v.scale || 1), v.scale || 1);
  const spr = (SPRITES[kind] || [])[((v.style || 0) % 3 + 3) % 3] || (SPRITES[kind] || [])[0];
  if (spr && spr.complete && spr.naturalWidth) {
    const h = size * 1.34, w = h * spr.naturalWidth / spr.naturalHeight;
    try { ctx.filter = `hue-rotate(${[0, 20, -20, 42, -42][((v.c || 0) % 5 + 5) % 5]}deg) saturate(0.90) sepia(0.16) contrast(0.97) brightness(1.02)`; } catch (e) {}
    ctx.drawImage(spr, -w / 2, -h / 2, w, h);
    ctx.filter = "none";
    const [ex, ey] = EYE_AT[kind] || [0, -0.1];
    eyes(ctx, ex * size, ey * size, size * 0.092, v.awake ? size * 0.088 : size * 0.034, v.awake, lookX);
  } else {
    (DRAW[kind] || DRAW.vase)(ctx, size, colourFor(kind, v.c || 0), v, lookX);
    detail(ctx, kind, size);
  }
  ctx.restore();
}
