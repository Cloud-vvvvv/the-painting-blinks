// One gallery panel: wallpaper, arch, floor, rug, pedestals and exhibits.
// The same painter draws both panels, so the only differences on screen
// are the seeded changes the engine made.

import { drawExhibit, shade } from "./art-objects.js";
import { PANEL_W, PANEL_H } from "./engine.js";

function wallpaper(ctx, g, x, y) {
  const grad = ctx.createLinearGradient(x, y, x + PANEL_W * 0.4, y + PANEL_H);
  grad.addColorStop(0, shade(g.wall, 0.14));
  grad.addColorStop(0.45, g.wall);
  grad.addColorStop(1, g.wall2);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, PANEL_W, PANEL_H);
  // Damask fleur motif: petal + stem + dot, tone-on-tone like real
  // flocked wallpaper in champion period rooms.
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 12; col++) {
      const dx = x + 24 + col * 48 + (row % 2) * 24;
      const dy = y + 22 + row * 38;
      ctx.fillStyle = "rgba(255,240,210,0.075)";
      for (const q of [-1, 0, 1]) {
        ctx.save(); ctx.translate(dx, dy); ctx.rotate(q * 0.55);
        ctx.beginPath(); ctx.ellipse(0, -7, 4.2, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = "rgba(0,0,0,0.10)";
      ctx.beginPath(); ctx.arc(dx, dy + 9, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Central arch window: a painted night landscape, not a flat wash —
  // sky gradient, moon glow, layered hills and pine silhouettes give
  // the room the depth champion scenes get from a background vista.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 190, y + 330);
  ctx.lineTo(x + 190, y + 130);
  ctx.quadraticCurveTo(x + 280, y + 18, x + 370, y + 130);
  ctx.lineTo(x + 370, y + 330);
  ctx.closePath(); ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x, y + 330);
  sky.addColorStop(0, "rgba(38,52,96,0.85)"); sky.addColorStop(0.55, "rgba(74,92,140,0.7)");
  sky.addColorStop(1, "rgba(140,150,180,0.55)");
  ctx.fillStyle = sky; ctx.fillRect(x + 190, y, 180, 330);
  const mg = ctx.createRadialGradient(x + 330, y + 78, 4, x + 330, y + 78, 70);
  mg.addColorStop(0, "rgba(255,246,210,0.75)"); mg.addColorStop(1, "rgba(255,246,210,0)");
  ctx.fillStyle = mg; ctx.fillRect(x + 190, y, 180, 220);
  ctx.fillStyle = "rgba(46,64,84,0.9)";
  ctx.beginPath(); ctx.moveTo(x + 190, y + 330); ctx.lineTo(x + 190, y + 252);
  ctx.quadraticCurveTo(x + 258, y + 206, x + 322, y + 248);
  ctx.quadraticCurveTo(x + 352, y + 266, x + 370, y + 256);
  ctx.lineTo(x + 370, y + 330); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(24,38,44,0.95)";
  ctx.beginPath(); ctx.moveTo(x + 190, y + 330); ctx.lineTo(x + 190, y + 292);
  ctx.quadraticCurveTo(x + 272, y + 256, x + 370, y + 296);
  ctx.lineTo(x + 370, y + 330); ctx.closePath(); ctx.fill();
  for (const [tx, th] of [[216,44],[240,58],[322,52],[348,38]]) {
    ctx.fillStyle = "rgba(14,26,30,0.95)";
    for (let tier = 0; tier < 3; tier++) {
      const tw = 20 - tier * 5, ty = y + 330 - th + tier * th * 0.3;
      ctx.beginPath(); ctx.moveTo(x + tx - tw / 2, ty + th * 0.34);
      ctx.lineTo(x + tx, ty); ctx.lineTo(x + tx + tw / 2, ty + th * 0.34);
      ctx.closePath(); ctx.fill();
    }
  }
  // Window mullions.
  ctx.strokeStyle = "rgba(30,22,16,0.65)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 280, y + 30); ctx.lineTo(x + 280, y + 330); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 190, y + 196); ctx.lineTo(x + 370, y + 196); ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x + 190, y + 330);
  ctx.lineTo(x + 190, y + 130);
  ctx.quadraticCurveTo(x + 280, y + 18, x + 370, y + 130);
  ctx.lineTo(x + 370, y + 330);
  ctx.closePath();
  ctx.strokeStyle = g.trim; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = "rgba(255,246,220,0.35)"; ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 196, y + 120, 168, 204);
  ctx.fillStyle = "rgba(245,240,210,0.9)";
  ctx.beginPath(); ctx.arc(x + 330, y + 78, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = g.wall;
  ctx.beginPath(); ctx.arc(x + 338, y + 72, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (const [sx, sy] of [[225, 70], [258, 110], [300, 52], [352, 128], [238, 160]]) {
    ctx.beginPath(); ctx.arc(x + sx, y + sy, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // Wall moulding rectangles between the exhibits.
  ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 2;
  for (const [mx, my, mw, mh] of [[18, 36, 104, 150], [438, 36, 104, 150], [18, 210, 70, 110], [472, 210, 70, 110]]) {
    ctx.strokeRect(x + mx, y + my, mw, mh);
  }
  // Velvet side curtains with gold tie-backs.
  for (const side of [0, 1]) {
    const cx = side ? x + PANEL_W - 34 : x;
    const velvet = ctx.createLinearGradient(cx, y, cx + 34, y);
    velvet.addColorStop(0, side ? "#571c2c" : "#8a3448");
    velvet.addColorStop(0.5, "#6e2438");
    velvet.addColorStop(1, side ? "#8a3448" : "#571c2c");
    ctx.fillStyle = velvet;
    ctx.beginPath();
    ctx.moveTo(cx, y);
    ctx.lineTo(cx + 34, y);
    ctx.quadraticCurveTo(cx + (side ? 6 : 28), y + 170, cx + (side ? 26 : 8), y + 338);
    ctx.lineTo(cx, y + 338);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,170,180,0.20)"; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 8 - 3, y + 6);
      ctx.quadraticCurveTo(cx + i * 8 - 3 + (side ? -4 : 4), y + 170, cx + i * 7 - 3, y + 330);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 8, y + 6);
      ctx.quadraticCurveTo(cx + i * 8 + (side ? -4 : 4), y + 170, cx + i * 7, y + 330);
      ctx.stroke();
    }
    ctx.fillStyle = g.trim;
    ctx.beginPath(); ctx.arc(cx + (side ? 10 : 24), y + 238, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Garland of small pennants under the cornice.
  for (let i = 0; i < 11; i++) {
    const gx = x + 52 + i * 46;
    const gy = y + 26 + Math.sin(i / 10 * Math.PI) * 14;
    ctx.fillStyle = i % 2 ? g.trim : g.rug;
    ctx.beginPath();
    ctx.moveTo(gx - 11, gy); ctx.lineTo(gx + 11, gy); ctx.lineTo(gx, gy + 20);
    ctx.closePath(); ctx.fill();
  }
  // Cornice and skirting.
  ctx.fillStyle = g.trim; ctx.fillRect(x, y, PANEL_W, 10);
  ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.fillRect(x, y + 330, PANEL_W, 8);
}


// Dense, identical-in-both-panels museum dressing. Champion spot-the-
// difference scenes (The Witch's Apothecary; June's Journey / Hidden Folks
// style rooms) win on a crowded, lived-in picture where targets hide by
// crowding, not on empty walls. Everything here is deterministic and drawn
// by the same painter for both panels, so it can never create an
// uncounted difference.
function decor(ctx, g, x, y, seed) {
  const cols = [g.trim, g.rug, "#7fe0c3", "#e8a0a0", "#9fb4c9", "#ffd75e"];
  // Damask dots + pinstripes over the wallpaper.
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < 14; i++) ctx.fillRect(x + 20 + i * 40, y + 10, 7, 328);
  ctx.fillStyle = "rgba(0,0,0,0.13)";
  for (let r = 0; r < 8; r++) for (let c = 0; c < 13; c++) {
    ctx.beginPath(); ctx.arc(x + 28 + c * 42 + (r % 2) * 21, y + 34 + r * 40, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Wainscot rail + panels along the lower wall.
  ctx.fillStyle = "rgba(0,0,0,0.30)"; ctx.fillRect(x, y + 296, PANEL_W, 42);
  ctx.fillStyle = g.trim; ctx.fillRect(x, y + 294, PANEL_W, 4);
  ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) ctx.strokeRect(x + 18 + i * 78, y + 304, 62, 28);
  // Small framed landscapes in the gaps between wall exhibits.
  const frames = [[118,158,44,34],[442,158,44,34],[118,206,36,28],[446,206,36,28],[232,150,30,24],[328,150,30,24]];
  frames.forEach(([fx,fy,fw,fh],i)=>{
    ctx.fillStyle="#3a2a18"; ctx.fillRect(x+fx-3,y+fy-3,fw+6,fh+6);
    ctx.fillStyle="#c9a44a"; ctx.fillRect(x+fx-1.5,y+fy-1.5,fw+3,fh+3);
    const fsky=ctx.createLinearGradient(x+fx,y+fy,x+fx,y+fy+fh);
    fsky.addColorStop(0,shade(cols[(i+seed)%cols.length],0.45));
    fsky.addColorStop(1,cols[(i+seed)%cols.length]);
    ctx.fillStyle=fsky; ctx.fillRect(x+fx,y+fy,fw,fh);
    ctx.fillStyle="rgba(255,248,220,0.85)";
    ctx.beginPath(); ctx.arc(x+fx+fw*0.72,y+fy+fh*0.3,4.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="rgba(20,40,30,0.75)";
    ctx.beginPath(); ctx.moveTo(x+fx,y+fy+fh); ctx.lineTo(x+fx+fw*0.38,y+fy+fh*0.42);
    ctx.lineTo(x+fx+fw*0.66,y+fy+fh*0.72); ctx.lineTo(x+fx+fw,y+fy+fh*0.5);
    ctx.lineTo(x+fx+fw,y+fy+fh); ctx.closePath(); ctx.fill();
  });
  // Wall sconces with warm light pools.
  for (const sx of [128, 432]) {
    const glow = ctx.createRadialGradient(x+sx, y+132, 4, x+sx, y+132, 74);
    glow.addColorStop(0,"rgba(255,205,105,0.42)"); glow.addColorStop(1,"rgba(255,205,105,0)");
    ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(x+sx,y+132,74,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=g.trim; ctx.fillRect(x+sx-3,y+128,6,22);
    ctx.fillStyle="#ffdf9e";
    ctx.beginPath(); ctx.moveTo(x+sx,y+104);
    ctx.quadraticCurveTo(x+sx+9,y+122,x+sx,y+130);
    ctx.quadraticCurveTo(x+sx-9,y+122,x+sx,y+104); ctx.fill();
  }
  // Chandelier crystals under the arch crown.
  ctx.strokeStyle="rgba(232,182,76,0.8)"; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x+280,y+10); ctx.lineTo(x+280,y+34); ctx.stroke();
  for (let i=-3;i<=3;i++){
    const cx=x+280+i*17, cy=y+42+Math.abs(i)*5;
    ctx.beginPath(); ctx.moveTo(x+280,y+34); ctx.lineTo(cx,cy); ctx.stroke();
    ctx.fillStyle=i%2?"#ffe9a8":"#bfe6ff";
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+5,cy+11); ctx.lineTo(cx,cy+20); ctx.lineTo(cx-5,cy+11);
    ctx.closePath(); ctx.fill();
  }
  // Crowded side shelves: potion bottles, jars and leaning books.
  for (const side of [0,1]) {
    const bx = side ? x+PANEL_W-118 : x+42;
    for (const sy of [286, 322]) {
      ctx.fillStyle="#4a3220"; ctx.fillRect(bx, y+sy, 76, 6);
      for (let i=0;i<6;i++){
        const ix=bx+5+i*12, h=15+((i*7+seed*3+sy)%13);
        ctx.globalAlpha=0.72; ctx.fillStyle=cols[(i+side*2+seed)%cols.length];
        if (i%3===2){ ctx.save(); ctx.translate(ix+4,y+sy); ctx.rotate(0.16); ctx.fillRect(-4,-h-4,8,h+4); ctx.restore(); }
        else { ctx.fillRect(ix,y+sy-h,8,h); ctx.fillRect(ix+2,y+sy-h-5,4,5);
          ctx.fillStyle="rgba(255,255,255,0.5)"; ctx.fillRect(ix+1.5,y+sy-h+3,2,h-6); }
      }
    }
  }
  ctx.globalAlpha=1;
  // Foreground: rope barrier, stanchions, crates, topiary, sleeping cat.
  for (const sx of [52, 508]) {
    ctx.fillStyle="#8a6a2b"; ctx.fillRect(x+sx-3,y+404,6,52);
    ctx.beginPath(); ctx.arc(x+sx,y+400,8,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x+sx,y+458,17,5,0,0,Math.PI*2); ctx.fill();
  }
  ctx.strokeStyle="#8a2438"; ctx.lineWidth=7; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(x+52,y+408); ctx.quadraticCurveTo(x+280,y+448,x+508,y+408); ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,0.25)"; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x+52,y+405); ctx.quadraticCurveTo(x+280,y+445,x+508,y+405); ctx.stroke();
  for (const [cx,cy] of [[26,430],[534,430]]) {
    ctx.fillStyle="#6e4a2a"; ctx.fillRect(x+cx-22,y+cy,44,34);
    ctx.strokeStyle="rgba(0,0,0,0.4)"; ctx.lineWidth=2; ctx.strokeRect(x+cx-22,y+cy,44,34);
    ctx.beginPath(); ctx.moveTo(x+cx-22,y+cy); ctx.lineTo(x+cx+22,y+cy+34);
    ctx.moveTo(x+cx+22,y+cy); ctx.lineTo(x+cx-22,y+cy+34); ctx.stroke();
    ctx.fillStyle="#2f6e45";
    ctx.beginPath(); ctx.arc(x+cx,y+cy-16,17,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+cx-13,y+cy-4,12,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+cx+13,y+cy-4,12,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="#ffd75e";
    for (let i=0;i<5;i++){ ctx.beginPath(); ctx.arc(x+cx-12+i*6,y+cy-22+(i%3)*9,2,0,Math.PI*2); ctx.fill(); }
  }
  // The museum cat, asleep on the rug in both pictures. Never a difference.
  ctx.save(); ctx.translate(x+280,y+436);
  ctx.fillStyle="rgba(0,0,0,0.30)"; ctx.beginPath(); ctx.ellipse(0,10,42,8,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#2b2b38"; ctx.beginPath(); ctx.ellipse(0,0,38,15,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(34,-6,13,0,Math.PI*2); ctx.fill();
  for (const q of [-1,1]){ ctx.beginPath(); ctx.moveTo(34+q*10,-15); ctx.lineTo(34+q*13,-27); ctx.lineTo(34+q*3,-18); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle="#2b2b38"; ctx.lineWidth=6;
  ctx.beginPath(); ctx.moveTo(-36,4); ctx.quadraticCurveTo(-56,-4,-50,-18); ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,0.65)"; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(30,-7,4,Math.PI*0.1,Math.PI*0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(40,-7,4,Math.PI*0.1,Math.PI*0.9); ctx.stroke();
  ctx.fillStyle="rgba(220,230,255,0.8)"; ctx.font="bold 13px Georgia,serif"; ctx.textAlign="center";
  ctx.fillText("z", 54, -26); ctx.font="bold 10px Georgia,serif"; ctx.fillText("z", 63, -37);
  ctx.restore();
  // Rug medallion + scattered brass coins (identical, purely dressing).
  ctx.strokeStyle="rgba(255,215,94,0.35)"; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(x+280,y+443,86,17,0,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle="rgba(255,215,94,0.75)";
  for (let i=0;i<14;i++){ ctx.beginPath(); ctx.arc(x+96+((i*67+seed*31)%368), y+428+((i*23)%34), 2.6,0,Math.PI*2); ctx.fill(); }
  // Painterly brushwork: deterministic short strokes and paper grain,
  // identical in both panels, to break the flat-vector read.
  ctx.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const bx = x + ((i * 137 + seed * 53) % 540) + 10;
    const by = y + ((i * 89 + seed * 29) % 320) + 8;
    const len = 14 + (i % 5) * 7, ang = ((i * 47) % 60 - 30) * Math.PI / 180;
    ctx.strokeStyle = i % 3 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.07)";
    ctx.lineWidth = 3 + (i % 4);
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len); ctx.stroke();
  }
  for (let i = 0; i < 260; i++) {
    const gx = x + ((i * 211 + seed * 97) % PANEL_W);
    const gy = y + ((i * 157 + seed * 41) % PANEL_H);
    ctx.fillStyle = i % 2 ? "rgba(255,246,220,0.05)" : "rgba(0,0,0,0.06)";
    ctx.fillRect(gx, gy, 2.2, 2.2);
  }
  // Spotlight cones from the cornice onto the pedestals.
  for (const sx of [92, 218, 342, 468]) {
    const cone = ctx.createLinearGradient(x + sx, y, x + sx, y + 300);
    cone.addColorStop(0, "rgba(255,225,150,0.14)"); cone.addColorStop(1, "rgba(255,225,150,0)");
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(x + sx - 8, y + 10); ctx.lineTo(x + sx + 8, y + 10);
    ctx.lineTo(x + sx + 58, y + 300); ctx.lineTo(x + sx - 58, y + 300);
    ctx.closePath(); ctx.fill();
  }
  // Vignette to seat the scene.
  const vg=ctx.createRadialGradient(x+280,y+235,190,x+280,y+235,430);
  vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(0,0,0,0.34)");
  ctx.fillStyle=vg; ctx.fillRect(x,y,PANEL_W,PANEL_H);
}

function floor(ctx, g, x, y) {
  const fy = y + 338;
  const grad = ctx.createLinearGradient(x, fy, x, y + PANEL_H);
  grad.addColorStop(0, g.floor);
  grad.addColorStop(1, "#2c1e12");
  ctx.fillStyle = grad;
  ctx.fillRect(x, fy, PANEL_W, PANEL_H - 338);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 70, fy);
    ctx.lineTo(x + i * 84 - 56, y + PANEL_H);
    ctx.stroke();
  }
  // Wood grain streaks + warm light pools reflected on the boards.
  ctx.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const gx = x + ((i * 127) % 540) + 10, gy = fy + 8 + ((i * 61) % 120);
    ctx.strokeStyle = i % 2 ? "rgba(255,210,150,0.07)" : "rgba(0,0,0,0.16)";
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 26 + (i % 4) * 12, gy + 3); ctx.stroke();
  }
  for (const sx of [128, 280, 432]) {
    const pool = ctx.createRadialGradient(x + sx, fy + 26, 4, x + sx, fy + 26, 92);
    pool.addColorStop(0, "rgba(255,205,105,0.16)"); pool.addColorStop(1, "rgba(255,205,105,0)");
    ctx.fillStyle = pool;
    ctx.save(); ctx.translate(x + sx, fy + 26); ctx.scale(1, 0.32); ctx.translate(-(x + sx), -(fy + 26));
    ctx.beginPath(); ctx.arc(x + sx, fy + 26, 92, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // Rug: woven gradient, fringe, border diamonds.
  const rugG = ctx.createLinearGradient(x, y + 420, x, y + 466);
  rugG.addColorStop(0, shade(g.rug, 0.16)); rugG.addColorStop(1, shade(g.rug, -0.22));
  ctx.fillStyle = rugG;
  ctx.beginPath();
  ctx.moveTo(x + 120, y + 420); ctx.lineTo(x + 440, y + 420);
  ctx.lineTo(x + 492, y + 466); ctx.lineTo(x + 68, y + 466);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = g.trim; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2;
  ctx.fillStyle = "rgba(255,215,94,0.28)";
  for (let i = 0; i < 9; i++) {
    ctx.save(); ctx.translate(x + 140 + i * 35, y + 443); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12); ctx.restore();
  }
  ctx.strokeStyle = "rgba(245,234,210,0.65)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const fx = x + 76 + i * 16.4;
    ctx.beginPath(); ctx.moveTo(fx, y + 464); ctx.lineTo(fx - 3, y + 474); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 150, y + 432); ctx.lineTo(x + 410, y + 432);
  ctx.lineTo(x + 448, y + 458); ctx.lineTo(x + 112, y + 458);
  ctx.closePath(); ctx.stroke();
}

function pedestal(ctx, x, y, w) {
  const marble = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y + 66);
  marble.addColorStop(0, "#7d7264"); marble.addColorStop(0.4, "#5d5247"); marble.addColorStop(1, "#3d352d");
  ctx.fillStyle = marble;
  ctx.fillRect(x - w / 2, y, w, 12);
  ctx.fillRect(x - w / 2 + 8, y + 12, w - 16, 44);
  ctx.fillRect(x - w / 2, y + 56, w, 10);
  // Marble veins + top bevel light + front panel moulding.
  ctx.strokeStyle = "rgba(235,228,210,0.20)"; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 14 + i * 22, y + 14);
    ctx.quadraticCurveTo(x - w / 2 + 26 + i * 22, y + 34, x - w / 2 + 18 + i * 24, y + 54); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,246,220,0.28)"; ctx.fillRect(x - w / 2, y, w, 3);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2 + 14, y + 18, w - 28, 32);
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.fillRect(x - w / 2 + 8, y + 12, 8, 44);
  ctx.fillStyle = "#e8b64c"; ctx.fillRect(x - 17, y + 28, 34, 11);
  ctx.fillStyle = "rgba(40,28,10,0.8)"; ctx.fillRect(x - 12, y + 32, 24, 2);
}


// The night keeper, identical in both panels: champion scenes carry a
// character (June's Journey's June), not only objects. Painted figure
// with lantern at the panel's left edge, behind the exhibits so it can
// never hide a change; gallery-tinted coat, same pose every round.
function keeper(ctx, g, x, y) {
  ctx.save(); ctx.translate(x + 36, y + PANEL_H); ctx.scale(1.16, 1.16); ctx.lineCap = "round";
  // Lantern glow pool.
  const glow = ctx.createRadialGradient(26, -86, 4, 26, -86, 86);
  glow.addColorStop(0, "rgba(255,205,105,0.40)"); glow.addColorStop(1, "rgba(255,205,105,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(26, -86, 86, 0, Math.PI * 2); ctx.fill();
  // Long coat: modelled gradient in the gallery rug colour, fur collar,
  // brass buttons, belt and key ring — a character, not a silhouette.
  const coat = ctx.createLinearGradient(-26, -150, 26, 0);
  coat.addColorStop(0, shade(g.rug, 0.28)); coat.addColorStop(0.55, g.rug); coat.addColorStop(1, shade(g.rug, -0.38));
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-13, -138); ctx.quadraticCurveTo(-30, -96, -27, -34);
  ctx.quadraticCurveTo(-26, -6, -30, 0); ctx.lineTo(24, 0);
  ctx.quadraticCurveTo(18, -52, 15, -96); ctx.quadraticCurveTo(13, -126, 8, -138);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(20,12,8,0.55)"; ctx.lineWidth = 2.4; ctx.stroke();
  // Coat shading strokes + hem trim.
  ctx.strokeStyle = "rgba(0,0,0,0.28)"; ctx.lineWidth = 3;
  for (const fx of [-16, -6, 6]) { ctx.beginPath(); ctx.moveTo(fx, -104);
    ctx.quadraticCurveTo(fx - 4, -52, fx - 2, -8); ctx.stroke(); }
  ctx.strokeStyle = g.trim; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-29, -7); ctx.lineTo(23, -7); ctx.stroke();
  ctx.fillStyle = "#e8b64c";
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-2, -116 + i * 17, 2.8, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "rgba(30,20,12,0.85)"; ctx.fillRect(-24, -66, 44, 8);
  ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = 2.4; ctx.strokeRect(-7, -66, 12, 8);
  // Key ring at the belt.
  ctx.strokeStyle = "#d9c27a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(16, -52, 6, 0, Math.PI * 2); ctx.stroke();
  for (const kx of [12, 19]) { ctx.beginPath(); ctx.moveTo(kx, -47); ctx.lineTo(kx, -34);
    ctx.moveTo(kx, -38); ctx.lineTo(kx + 5, -38); ctx.stroke(); }
  // Arm reaching to the lantern + sleeve cuff.
  ctx.strokeStyle = shade(g.rug, -0.12); ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(10, -124); ctx.quadraticCurveTo(30, -110, 27, -94); ctx.stroke();
  ctx.strokeStyle = "rgba(245,234,210,0.9)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(24, -98); ctx.lineTo(29, -92); ctx.stroke();
  // Lantern: cage, flame, handle.
  ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(27, -96, 7, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#2b2118"; ctx.fillRect(15, -92, 24, 5); ctx.fillRect(15, -64, 24, 5);
  const flame = ctx.createRadialGradient(27, -78, 2, 27, -78, 17);
  flame.addColorStop(0, "#fff3c9"); flame.addColorStop(0.45, "#ffb84d"); flame.addColorStop(1, "rgba(255,140,40,0.15)");
  ctx.fillStyle = flame; ctx.fillRect(17, -90, 20, 24);
  ctx.strokeStyle = "rgba(40,28,16,0.8)"; ctx.lineWidth = 2;
  for (const lx of [17, 27, 37]) { ctx.beginPath(); ctx.moveTo(lx, -90); ctx.lineTo(lx, -66); ctx.stroke(); }
  // Head: modelled face, moustache, brows, night cap with tassel, scarf.
  ctx.fillStyle = "#f0e2c4";
  ctx.beginPath(); ctx.ellipse(-2, -140, 17, 8, 0, 0, Math.PI * 2); ctx.fill(); // scarf
  ctx.strokeStyle = "#c96f8a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-14, -136); ctx.quadraticCurveTo(-18, -116, -12, -102); ctx.stroke();
  const skin = ctx.createRadialGradient(-8, -162, 3, -2, -156, 24);
  skin.addColorStop(0, "#f6d3ab"); skin.addColorStop(0.6, "#e8b98c"); skin.addColorStop(1, "#c98f5f");
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(-2, -156, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(220,120,110,0.45)";
  for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(-2 + q * 9, -148, 4.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = "#3a2a1c"; ctx.lineWidth = 2.6;
  for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(-2 + q * 6, -162, 4.6, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
  ctx.fillStyle = "#241610";
  for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(-2 + q * 6 + 1.6, -156, 2.1, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = "rgba(150,95,60,0.8)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, -154); ctx.quadraticCurveTo(3, -148, 0, -146); ctx.stroke();
  // Big moustache + beard shadow.
  ctx.fillStyle = "#e8e0d0";
  ctx.beginPath(); ctx.ellipse(-2, -142, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-2, -136, 10, 7, 0, 0, Math.PI); ctx.fill();
  // Night cap: folded cone, band, tassel.
  const cap = ctx.createLinearGradient(-18, -196, 14, -168);
  cap.addColorStop(0, shade(g.wall, 0.35)); cap.addColorStop(1, shade(g.wall2, -0.1));
  ctx.fillStyle = cap;
  ctx.beginPath(); ctx.moveTo(-17, -168); ctx.quadraticCurveTo(-6, -202, 16, -196);
  ctx.quadraticCurveTo(24, -188, 12, -182); ctx.quadraticCurveTo(8, -172, 13, -168);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(245,234,210,0.95)"; ctx.fillRect(-17, -172, 31, 7);
  ctx.fillStyle = "#e8b64c"; ctx.beginPath(); ctx.arc(17, -191, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Per-gallery storytelling layer: each room tells its own story the way
// champion themed rooms do (apothecary shelves, June's Journey sets).
// Identical in both panels, drawn behind exhibits, deterministic by
// gallery index — narrative density with zero uncounted differences.
function storyProps(ctx, g, x, y, idx) {
  ctx.save(); ctx.lineCap = "round";
  const trim = g.trim;
  const sil = "rgba(10,8,18,0.34)", soft = "rgba(255,240,210,0.20)";
  if (idx === 0) { // Gilded Menagerie: cage bars, feathers, paw prints
    ctx.strokeStyle = "rgba(232,182,76,0.4)"; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x + 386 + i * 18, y + 196); ctx.lineTo(x + 386 + i * 18, y + 292); ctx.stroke(); }
    ctx.strokeRect(x + 380, y + 190, 122, 108);
    for (const [fx, fy, c] of [[86,120,"#3a9e8a"],[104,104,"#e8b64c"],[470,116,"#c96f8a"]]) {
      ctx.fillStyle = c; ctx.save(); ctx.translate(x + fx, y + fy); ctx.rotate(0.5);
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x + 150 + i * 58, y + 402 + (i % 2) * 16, 9, 6, 0.4, 0, Math.PI * 2); ctx.fill(); }
  } else if (idx === 1) { // Hall of Tides: portholes, waves, anchor, rope
    for (const px of [96, 464]) {
      ctx.fillStyle = "#0e2c40"; ctx.beginPath(); ctx.arc(x + px, y + 108, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = trim; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = "rgba(190,230,255,0.85)"; ctx.beginPath(); ctx.arc(x + px + 12, y + 92, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(140,210,235,0.8)"; ctx.lineWidth = 3;
      for (let w = 0; w < 3; w++) { ctx.beginPath(); ctx.arc(x + px - 14 + w * 14, y + 118, 8, Math.PI, Math.PI * 2); ctx.stroke(); }
    }
    ctx.strokeStyle = "rgba(210,180,120,0.75)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 280, y + 196); ctx.lineTo(x + 280, y + 262); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 280, y + 262, 26, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 252, y + 218); ctx.lineTo(x + 308, y + 218); ctx.stroke();
  } else if (idx === 2) { // Clockwork Wing: wall gears, key, blueprint lines
    for (const [gx, gy, r] of [[92,110,38],[468,104,30],[452,238,22]]) {
      ctx.fillStyle = "rgba(224,164,88,0.5)";
      for (let t = 0; t < 8; t++) { const a = t / 8 * Math.PI * 2;
        ctx.save(); ctx.translate(x + gx, y + gy); ctx.rotate(a); ctx.fillRect(-5, -r - 8, 10, 14); ctx.restore(); }
      ctx.beginPath(); ctx.arc(x + gx, y + gy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = g.wall; ctx.beginPath(); ctx.arc(x + gx, y + gy, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = soft; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 60, y + 250 + i * 12); ctx.lineTo(x + 150, y + 250 + i * 12); ctx.stroke(); }
  } else if (idx === 3) { // Gallery of Masks: mask silhouettes, ribbons, playbill
    ctx.fillStyle = sil;
    for (const [mx, my] of [[78,96],[482,92],[70,252],[490,248]]) {
      ctx.beginPath(); ctx.ellipse(x + mx, y + my, 20, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = g.wall;
      for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + mx + q * 8, y + my - 6, 4.5, 3, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = sil;
    }
    ctx.strokeStyle = "rgba(224,90,122,0.55)"; ctx.lineWidth = 5;
    for (const q of [0, 1]) { ctx.beginPath(); ctx.moveTo(x + (q ? 520 : 40), y + 150);
      ctx.quadraticCurveTo(x + (q ? 470 : 90), y + 210, x + (q ? 524 : 36), y + 280); ctx.stroke(); }
    ctx.fillStyle = "rgba(245,234,210,0.88)"; ctx.fillRect(x + 452, y + 300, 52, 66);
    ctx.fillStyle = "#7a2b3a"; ctx.font = "bold 11px Georgia,serif"; ctx.textAlign = "center";
    ctx.fillText("ONE", x + 478, y + 320); ctx.fillText("NIGHT", x + 478, y + 336); ctx.fillText("ONLY", x + 478, y + 352);
  } else if (idx === 4) { // Botanical Vault: vines, glass dome arcs, watering can
    ctx.strokeStyle = "rgba(90,180,110,0.65)"; ctx.lineWidth = 4;
    for (const vx of [56, 120, 440, 504]) {
      ctx.beginPath(); ctx.moveTo(x + vx, y + 8);
      ctx.quadraticCurveTo(x + vx + 22, y + 90, x + vx - 8, y + 180); ctx.stroke();
      ctx.fillStyle = "rgba(110,200,130,0.75)";
      for (let i = 0; i < 5; i++) { ctx.beginPath();
        ctx.ellipse(x + vx + (i % 2 ? 14 : -12), y + 34 + i * 34, 13, 6, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.strokeStyle = "rgba(200,240,255,0.35)"; ctx.lineWidth = 3;
    for (const r of [150, 205, 260]) { ctx.beginPath(); ctx.arc(x + 280, y + 340, r, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  } else if (idx === 5) { // Armoury: shields, banner, crossed pikes
    for (const sx of [92, 468]) {
      ctx.fillStyle = "rgba(160,170,190,0.55)";
      ctx.beginPath(); ctx.moveTo(x + sx - 30, y + 76); ctx.lineTo(x + sx + 30, y + 76);
      ctx.lineTo(x + sx + 30, y + 128); ctx.quadraticCurveTo(x + sx, y + 168, x + sx - 30, y + 128);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = trim; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#a63d40"; ctx.fillRect(x + sx - 6, y + 84, 12, 58); ctx.fillRect(x + sx - 22, y + 100, 44, 12);
    }
    ctx.fillStyle = "rgba(90,40,60,0.85)"; ctx.fillRect(x + 248, y + 14, 64, 96);
    ctx.beginPath(); ctx.moveTo(x + 248, y + 110); ctx.lineTo(x + 280, y + 84); ctx.lineTo(x + 312, y + 110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(x + 280, y + 52, 15, 0, Math.PI * 2); ctx.fill();
  } else if (idx === 6) { // Porcelain Court: plate wall, lattice screen
    for (const [px, py, r] of [[84,100,28],[132,150,20],[476,100,28],[428,150,20],[84,240,20],[476,240,20]]) {
      ctx.fillStyle = "rgba(245,240,230,0.9)"; ctx.beginPath(); ctx.arc(x + px, y + py, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#7a9ec9"; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + px, y + py, r * 0.55, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(90,50,40,0.6)"; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + 200 + i * 32, y + 286); ctx.lineTo(x + 200 + i * 32, y + 338); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x + 196, y + 312); ctx.lineTo(x + 364, y + 312); ctx.stroke();
  } else if (idx === 7) { // Observatory: star chart, telescope silhouette, comet
    ctx.strokeStyle = "rgba(200,220,255,0.5)"; ctx.lineWidth = 1.6;
    const stars = [[70,80],[120,130],[90,190],[470,76],[430,140],[492,200],[210,60],[356,54]];
    ctx.beginPath(); stars.forEach(([sx, sy], i) => i ? ctx.lineTo(x + sx, y + sy) : ctx.moveTo(x + sx, y + sy)); ctx.stroke();
    ctx.fillStyle = "#fff3c9";
    for (const [sx, sy] of stars) { ctx.beginPath(); ctx.arc(x + sx, y + sy, 3.4, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = "rgba(255,240,200,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 386, y + 44); ctx.lineTo(x + 452, y + 96); ctx.stroke();
    ctx.fillStyle = sil;
    ctx.save(); ctx.translate(x + 470, y + 300); ctx.rotate(-0.6); ctx.fillRect(-14, -70, 28, 84); ctx.restore();
    ctx.strokeStyle = sil; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x + 470, y + 300); ctx.lineTo(x + 438, y + 356); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 470, y + 300); ctx.lineTo(x + 502, y + 356); ctx.stroke();
  } else if (idx === 8) { // Toy Attic: blocks, kite, bunting, rocking horse shadow
    const cols = ["#c94a4a", "#3a7dc9", "#e8b64c", "#3ac97d"];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.globalAlpha = 0.8;
      ctx.fillRect(x + 56 + (i % 2) * 38, y + 300 - Math.floor(i / 2) * 38, 34, 34);
      ctx.fillStyle = "#fff8e6"; ctx.font = "bold 20px Georgia,serif"; ctx.textAlign = "center";
      ctx.fillText("ABCD"[i], x + 73 + (i % 2) * 38, y + 324 - Math.floor(i / 2) * 38); });
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(201,74,74,0.85)";
    ctx.beginPath(); ctx.moveTo(x + 468, y + 60); ctx.lineTo(x + 512, y + 110); ctx.lineTo(x + 468, y + 170); ctx.lineTo(x + 424, y + 110);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = soft; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 468, y + 170); ctx.quadraticCurveTo(x + 430, y + 230, x + 462, y + 290); ctx.stroke();
  } else if (idx === 9) { // Crypt of Kings: sarcophagus arch, torches, stone seams
    ctx.strokeStyle = "rgba(200,190,170,0.4)"; ctx.lineWidth = 3;
    for (let r = 0; r < 5; r++) { ctx.beginPath(); ctx.moveTo(x + 36, y + 60 + r * 56); ctx.lineTo(x + 524, y + 60 + r * 56); ctx.stroke(); }
    for (const tx of [84, 476]) {
      const glow = ctx.createRadialGradient(x + tx, y + 150, 4, x + tx, y + 150, 80);
      glow.addColorStop(0, "rgba(255,160,60,0.5)"); glow.addColorStop(1, "rgba(255,160,60,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + tx, y + 150, 80, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffb84d";
      ctx.beginPath(); ctx.moveTo(x + tx, y + 112); ctx.quadraticCurveTo(x + tx + 13, y + 142, x + tx, y + 158);
      ctx.quadraticCurveTo(x + tx - 13, y + 142, x + tx, y + 112); ctx.fill();
      ctx.fillStyle = "#4a3220"; ctx.fillRect(x + tx - 4, y + 158, 8, 44);
    }
    ctx.fillStyle = sil; ctx.fillRect(x + 226, y + 268, 108, 62);
    ctx.beginPath(); ctx.ellipse(x + 280, y + 268, 54, 20, 0, Math.PI, Math.PI * 2); ctx.fill();
  } else if (idx === 10) { // Sunroom: tall windows, sun rays, trellis
    for (const wx of [64, 428]) {
      ctx.fillStyle = "rgba(255,236,170,0.34)"; ctx.fillRect(x + wx, y + 36, 68, 220);
      ctx.strokeStyle = "rgba(120,90,40,0.8)"; ctx.lineWidth = 4; ctx.strokeRect(x + wx, y + 36, 68, 220);
      ctx.beginPath(); ctx.moveTo(x + wx + 34, y + 36); ctx.lineTo(x + wx + 34, y + 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + wx, y + 146); ctx.lineTo(x + wx + 68, y + 146); ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,214,110,0.16)";
    ctx.beginPath(); ctx.moveTo(x + 132, y + 60); ctx.lineTo(x + 360, y + 338); ctx.lineTo(x + 200, y + 338); ctx.lineTo(x + 64, y + 160);
    ctx.closePath(); ctx.fill();
  } else { // Vault of the First Blink: watching-eye motifs, keyhole door
    for (const [ex, ey, r] of [[84,100,30],[476,96,26],[76,248,22],[484,244,22]]) {
      ctx.strokeStyle = "rgba(127,224,195,0.55)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + ex - r, y + ey);
      ctx.quadraticCurveTo(x + ex, y + ey - r * 0.8, x + ex + r, y + ey);
      ctx.quadraticCurveTo(x + ex, y + ey + r * 0.8, x + ex - r, y + ey); ctx.stroke();
      ctx.fillStyle = "rgba(127,224,195,0.7)";
      ctx.beginPath(); ctx.arc(x + ex, y + ey, r * 0.28, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = sil; ctx.fillRect(x + 244, y + 210, 72, 128);
    ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(x + 280, y + 262, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + 275, y + 262, 10, 30);
  }
  // Oil-paint surface: impasto dabs + canvas weave + chiaroscuro wash.
  for (let i = 0; i < 150; i++) {
    const bx = x + ((i * 173 + idx * 61) % 540) + 10;
    const by = y + ((i * 113 + idx * 37) % 330) + 6;
    ctx.fillStyle = i % 3 ? "rgba(255,240,210,0.05)" : "rgba(0,0,0,0.08)";
    ctx.beginPath(); ctx.ellipse(bx, by, 9 + (i % 4) * 4, 3 + (i % 3), (i % 7) * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.028)"; ctx.lineWidth = 1;
  for (let i = 0; i < 28; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * 17); ctx.lineTo(x + PANEL_W, y + i * 17); ctx.stroke(); }
  const wash = ctx.createLinearGradient(x, y, x + PANEL_W, y);
  wash.addColorStop(0, "rgba(255,205,120,0.10)"); wash.addColorStop(0.55, "rgba(0,0,0,0)");
  wash.addColorStop(1, "rgba(40,60,120,0.13)");
  ctx.fillStyle = wash; ctx.fillRect(x, y, PANEL_W, PANEL_H);
  // Dust motes drifting in the light (static, identical both panels).
  ctx.fillStyle = "rgba(255,240,200,0.5)";
  for (let i = 0; i < 36; i++) {
    ctx.beginPath(); ctx.arc(x + ((i * 149 + idx * 43) % 530) + 15, y + ((i * 97) % 300) + 20, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}


// Whole-panel oil-paint finish: soft bloom (blurred copy in soft-light),
// warm-cool grade and deterministic canvas grain. Applied identically to
// both panels after exhibits, so it cannot create or hide a difference —
// markers/HUD are drawn later in render.js and stay crisp.
let _grain = null, _bloom = null, _paint = null;
function grainPattern(ctx) {
  if (_grain) return _grain;
  const c = document.createElement("canvas"); c.width = c.height = 140;
  const g = c.getContext("2d");
  let s = 1234567;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 5200; i++) {
    const v = rnd();
    g.fillStyle = v > 0.5 ? `rgba(255,246,224,${0.03 + rnd() * 0.06})` : `rgba(8,6,14,${0.03 + rnd() * 0.06})`;
    g.fillRect(rnd() * 140, rnd() * 140, 1.4, 1.4);
  }
  // Canvas weave threads.
  g.fillStyle = "rgba(255,255,255,0.028)";
  for (let i = 0; i < 140; i += 3) g.fillRect(i, 0, 1, 140);
  g.fillStyle = "rgba(0,0,0,0.032)";
  for (let i = 1; i < 140; i += 3) g.fillRect(0, i, 140, 1);
  _grain = ctx.createPattern(c, "repeat");
  return _grain;
}
function oilFinish(ctx, px, py) {
  ctx.save();
  ctx.beginPath(); ctx.rect(px, py, PANEL_W, PANEL_H); ctx.clip();
  // Hand-drawn edge wobble: fractal-noise displacement of the finished
  // panel, identical field for both panels, so straight vector edges
  // read as inked illustration lines and no difference is created.
  try {
    if (!_paint) { _paint = document.createElement("canvas"); _paint.width = PANEL_W; _paint.height = PANEL_H; }
    const pc = _paint.getContext("2d");
    pc.clearRect(0, 0, PANEL_W, PANEL_H);
    pc.drawImage(ctx.canvas, px, py, PANEL_W, PANEL_H, 0, 0, PANEL_W, PANEL_H);
    ctx.clearRect(px, py, PANEL_W, PANEL_H);
    ctx.filter = "url(#paintWobble) saturate(0.96)";
    ctx.drawImage(_paint, px, py);
    ctx.filter = "none";
  } catch (e) { ctx.filter = "none"; }
  // Bloom: half-res blurred snapshot of this panel, soft-light blended.
  try {
    if (!_bloom) { _bloom = document.createElement("canvas"); _bloom.width = PANEL_W / 2; _bloom.height = PANEL_H / 2; }
    const b = _bloom.getContext("2d");
    b.filter = "blur(3px) saturate(1.08) contrast(1.03)";
    b.drawImage(ctx.canvas, px, py, PANEL_W, PANEL_H, 0, 0, PANEL_W / 2, PANEL_H / 2);
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.85;
    ctx.drawImage(_bloom, px, py, PANEL_W, PANEL_H);
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.18;
    ctx.drawImage(_bloom, px, py, PANEL_W, PANEL_H);
  } catch (e) { /* filter unsupported: grade + grain still apply */ }
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  // Warm key / cool shade grade.
  const grade = ctx.createLinearGradient(px, py, px + PANEL_W, py + PANEL_H);
  grade.addColorStop(0, "rgba(255,196,110,0.10)");
  grade.addColorStop(0.5, "rgba(0,0,0,0)");
  grade.addColorStop(1, "rgba(46,64,130,0.12)");
  ctx.fillStyle = grade; ctx.fillRect(px, py, PANEL_W, PANEL_H);
  // Foreground depth: soft dark foliage/frame corners, identical in
  // both panels, seating the room in painted space (champion depth).
  for (const [cx, cy] of [[px, py + PANEL_H], [px + PANEL_W, py + PANEL_H], [px, py], [px + PANEL_W, py]]) {
    const fg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 190);
    fg.addColorStop(0, "rgba(8,10,16,0.34)"); fg.addColorStop(1, "rgba(8,10,16,0)");
    ctx.fillStyle = fg; ctx.fillRect(px, py, PANEL_W, PANEL_H);
  }
  // Gouache impasto: deterministic dry-brush strokes laid over plate,
  // exhibits and keeper alike (relative coords, identical both panels),
  // so cut-out sprites and background share one painted surface.
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  let seed = 987654321;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pigments = ["255,232,190","214,164,96","120,86,52","70,84,110","150,120,84","240,220,180"];
  for (let i = 0; i < 900; i++) {
    const x = px + rnd() * PANEL_W, y = py + rnd() * PANEL_H;
    const len = 7 + rnd() * 26, ang = (rnd() - 0.5) * 0.9 + (rnd() > 0.72 ? Math.PI / 2 : 0);
    ctx.strokeStyle = `rgba(${pigments[(rnd() * pigments.length) | 0]},${0.10 + rnd() * 0.16})`;
    ctx.lineWidth = 1 + rnd() * 3.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5 + (rnd() - 0.5) * 3,
      x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke();
  }
  ctx.restore();
  // Matte gouache paper: lift blacks, warm the whites, kill digital gloss.
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "rgba(246,232,205,0.16)"; ctx.fillRect(px, py, PANEL_W, PANEL_H);
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = "rgba(38,30,22,0.10)"; ctx.fillRect(px, py, PANEL_W, PANEL_H);
  ctx.globalCompositeOperation = "source-over";
  // Grain + weave.
  ctx.fillStyle = grainPattern(ctx);
  ctx.fillRect(px, py, PANEL_W, PANEL_H);
  ctx.restore();
}

// Hand-painted gallery plate (generated illustration, disclosed in
// README): the SAME plate underlies both panels, tinted per gallery,
// so it lifts the art to raster-illustration level while creating
// zero uncounted differences. Procedural dressing/exhibits draw on top.
const plates = Array.from({ length: 12 }, (_, i) => `assets/galleries/gallery-${String(i).padStart(2, "0")}.jpg`).map((src) => {
  const im = new Image(); im.src = src; return im;
});
const keeperImgs = Array.from({length:12},(_,i)=>{const im=new Image(); im.src=`assets/keepers/keeper-${String(i).padStart(2,"0")}.png`; return im;});
function drawPlate(ctx, g, px, py, idx = 0) {
  const plate = plates[Math.abs(idx) % plates.length];
  if (!plate.complete || !plate.naturalWidth) return false;
  try { ctx.filter = "brightness(1.06) saturate(0.92)"; } catch(e) {}
  ctx.drawImage(plate, px, py, PANEL_W, PANEL_H);
  ctx.filter = "none";
  // Per-gallery colour grade so 12 rooms don't read identical.
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = g.wall;
  ctx.fillRect(px, py, PANEL_W, PANEL_H);
  ctx.globalCompositeOperation = "soft-light";
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = g.rug;
  ctx.fillRect(px, py, PANEL_W, PANEL_H);
  ctx.restore();
  return true;
}

export function drawPanel(ctx, hunt, exhibits, px, py, opts = {}) {
  const g = hunt.gallery;
  ctx.save();
  ctx.beginPath(); ctx.rect(px, py, PANEL_W, PANEL_H); ctx.clip();
  if (opts.mirror) {
    ctx.translate(px + PANEL_W, py);
    ctx.scale(-1, 1);
    ctx.translate(-px, -py);
  }
  const plated = drawPlate(ctx, g, px, py, hunt.galleryIndex || 0);
  if (!plated) { wallpaper(ctx, g, px, py); floor(ctx, g, px, py); }
  if (!plated) decor(ctx, g, px, py, hunt.galleryIndex || 0);
  ctx.save(); ctx.globalAlpha = plated ? 0.45 : 1; storyProps(ctx, g, px, py, hunt.galleryIndex || 0); ctx.restore();
  // Animated keeper, identical phase in both panels (same `now`), so
  // animation never creates an uncounted difference: breathing bob,
  // lantern sway + flickering glow, drifting dust in the lamplight.
  // Each gallery dresses him differently: coat hue-rotate livery,
  // stance flip and height vary by gallery — 12 keeper variants.
  const t = (opts.now || 0) / 1000;
  const gi = hunt.galleryIndex || 0;
  const keeperImg = keeperImgs[gi % 12];
  if (keeperImg.complete && keeperImg.naturalWidth) {
    const kh = 262 + (gi % 3) * 8, kw = kh * keeperImg.naturalWidth / keeperImg.naturalHeight;
    const bob = Math.sin(t * 1.6) * 2.2;
    const sway = Math.sin(t * 0.9) * 0.012;
    const flicker = 0.30 + 0.07 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 13.7);
    const flip = 1; // stance flip baked into variant sprite
    const lx = px + 280 - flip * 36, ly = py + PANEL_H - 96 + bob;
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 104);
    glow.addColorStop(0, `rgba(255,205,105,${flicker.toFixed(3)})`); glow.addColorStop(1, "rgba(255,205,105,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 104, 0, Math.PI * 2); ctx.fill();
    const ksh = ctx.createRadialGradient(px+280, py+PANEL_H-4, 4, px+280, py+PANEL_H-4, 74);
    ksh.addColorStop(0,"rgba(20,12,6,0.42)"); ksh.addColorStop(1,"rgba(20,12,6,0)");
    ctx.fillStyle=ksh; ctx.beginPath(); ctx.ellipse(px+280,py+PANEL_H-4,74,15,0,0,Math.PI*2); ctx.fill();
    ctx.save();
    ctx.translate(px + 280, py + PANEL_H + bob);
    ctx.rotate(sway); ctx.scale(flip, 1);
    try { ctx.filter = "saturate(0.92) sepia(0.14) contrast(0.97)"; } catch(e) {}
    ctx.drawImage(keeperImg, -kw / 2, -kh, kw, kh);
    ctx.filter = "none";
    ctx.restore();
    // Dust motes drifting through lamplight, same field both panels.
    ctx.fillStyle = "rgba(255,238,190,0.5)";
    for (let i = 0; i < 22; i++) {
      const dx = px + ((i * 89 + t * (6 + i % 5)) % PANEL_W);
      const dy = py + ((i * 61 + Math.sin(t * 0.7 + i) * 9 + PANEL_H) % PANEL_H);
      ctx.beginPath(); ctx.arc(dx, dy, 1.1 + (i % 3) * 0.5, 0, Math.PI * 2); ctx.fill();
    }
  } else keeper(ctx, g, px, py);
  for (const e of exhibits) {
    if (e.row === "pedestal") pedestal(ctx, px + e.x, py + e.y + e.size * 0.52, 92);
    if (e.row === "hanging") {
      ctx.strokeStyle = "rgba(232,182,76,0.75)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + e.x, py + 10); ctx.lineTo(px + e.x, py + e.y - e.size * 0.55); ctx.stroke();
    }
  }
  for (const e of exhibits) {
    if (e.hidden) {
      // A pale ghost outline where the exhibit stood: fair, but easy to miss.
      ctx.save();
      ctx.globalAlpha = 0.16;
      drawExhibit(ctx, e.kind, px + e.x, py + e.y, e.size * 1.14, { ...e.variant, awake: false });
      ctx.restore();
      continue;
    }
    const csh = ctx.createRadialGradient(px+e.x, py+e.y+e.size*0.62, 2, px+e.x, py+e.y+e.size*0.62, e.size*0.55);
    csh.addColorStop(0,"rgba(24,14,6,0.40)"); csh.addColorStop(0.65,"rgba(24,14,6,0.18)"); csh.addColorStop(1,"rgba(24,14,6,0)");
    ctx.fillStyle = csh;
    ctx.beginPath(); ctx.ellipse(px + e.x, py + e.y + e.size * 0.62, e.size * 0.55, e.size * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    const blink = e.variant.awake && opts.blinkPhase > 0.92;
    const variant = blink ? { ...e.variant, awake: false } : e.variant;
    const awakePulse = e.variant.awake ? 1 + 0.025 * Math.sin(((opts.now || 0) / 1000) * 2.4) : 1;
    drawExhibit(ctx, e.kind, px + e.x, py + e.y, e.size * 1.14 * awakePulse, variant, opts.lookX || 0);
    // No ring around the awake exhibit: champions are fair. The only
    // tell is the open eyes themselves (and the blink).
  }
  ctx.restore();
  oilFinish(ctx, px, py);
  ctx.strokeStyle = g.trim; ctx.lineWidth = 4;
  ctx.strokeRect(px, py, PANEL_W, PANEL_H);
  ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 1.5;
  ctx.strokeRect(px + 5, py + 5, PANEL_W - 10, PANEL_H - 10);
}

export function drawMarker(ctx, x, y, r, colour, pulse) {
  ctx.save();
  ctx.lineCap = "round";
  // Irregular hand-painted gilt ring: two broken chalk arcs with
  // varying radius/width, matte — no neon glow, reads as paint on top.
  for (const [rr, alpha, lw, off] of [[r + pulse * 3, 0.92, 3.4, 0], [r - 3 + pulse * 3, 0.45, 1.8, 1.7]]) {
    ctx.strokeStyle = colour; ctx.globalAlpha = alpha; ctx.lineWidth = lw;
    for (let a = 0; a < Math.PI * 2; a += 0.42) {
      const wob = Math.sin(a * 3 + off) * 1.6 + Math.sin(a * 7 + off * 2) * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, rr + wob, a + off, a + off + 0.34);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(x, y - r - pulse * 3, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2a2118";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("✓", x, y - r - pulse * 3 + 0.5);
  ctx.restore();
}
