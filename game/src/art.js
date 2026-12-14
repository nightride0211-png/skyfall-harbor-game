// Painterly canvas art for TIDEFALL HARBOR: one light source (the low sun
// over the harbor), warm town and pier above, cool water filling the lower
// half, depth layers of rooftops, lanterns, kelp and the harbor floor.

import { clamp, lerp } from './config.js';
import { waterSurfaceY } from './world.js';

export function txt(ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 600) + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,32,44,0.88)';
  ctx.strokeStyle = 'rgba(255,205,120,0.85)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 8);
  ctx.stroke();
  if (title) {
    ctx.fillStyle = 'rgba(255,183,71,0.16)';
    roundRect(ctx, x + 6, y + 6, w - 12, 24, 6);
    ctx.fill();
    txt(ctx, title, x + w / 2, y + 19, 13, '#ffd98a', 'center', 800);
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function bar(ctx, x, y, w, h, frac, color, back) {
  ctx.fillStyle = back || 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  const fw = clamp(frac, 0, 1) * w;
  if (fw > 2) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, fw, h, h / 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    roundRect(ctx, x + 2, y + 2, Math.max(0, fw - 4), h * 0.38, h / 4); ctx.fill();
  }
}

// Big painted harbor sign over the pier: the title reads at thumbnail size.
export function drawTitleSign(ctx, g) {
  const x = 640 - 262, y = 64, w = 524, h = 54;
  ctx.strokeStyle = 'rgba(70,45,30,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 40, y); ctx.lineTo(x + 24, y - 8);
  ctx.moveTo(x + w - 40, y); ctx.lineTo(x + w - 24, y - 8); ctx.stroke();
  const board = ctx.createLinearGradient(0, y, 0, y + h);
  board.addColorStop(0, '#7a4a2b'); board.addColorStop(0.5, '#96603a'); board.addColorStop(1, '#6e4525');
  ctx.fillStyle = board;
  roundRect(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(60,35,18,0.55)'; ctx.lineWidth = 1.2;
  for (const py of [y + 18, y + 36]) { ctx.beginPath(); ctx.moveTo(x + 8, py); ctx.lineTo(x + w - 8, py); ctx.stroke(); }
  txt(ctx, 'TIDEFALL HARBOR', 640, y + 21, 34, '#fff3d6', 'center', 900);
  txt(ctx, 'land 1,200 shells of fish before the 18:00 bell', 640, y + 43, 13.5, '#ffe9a8', 'center', 800);
  // Little fish carvings at both ends of the sign.
  drawFishShape(ctx, x + 42, y + 27, 52, 1, '#ffd166', false, Math.sin(g.t * 5));
  drawFishShape(ctx, x + w - 42, y + 27, 52, -1, '#ffd166', false, Math.cos(g.t * 5));
}

export function drawSky(ctx, g) {
  const W = 1280, H = 720;
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, '#5fa8c9');
  sky.addColorStop(0.45, '#a8d8d8');
  sky.addColorStop(0.78, '#f7e3b0');
  sky.addColorStop(1, '#f2c98a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Low sun, one warm source over the harbor, upper centre-left.
  const sun = ctx.createRadialGradient(345, 150, 8, 345, 150, 400);
  sun.addColorStop(0, 'rgba(255,246,200,0.98)');
  sun.addColorStop(0.18, 'rgba(255,230,160,0.55)');
  sun.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, 470);
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(345, 150, 34, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(345, 150, 27, 0, 6.29); ctx.fill();

  // Painterly clouds drifting over the town.
  ctx.fillStyle = 'rgba(255,250,238,0.85)';
  const clouds = [[330, 120, 1], [700, 96, 0.8], [920, 150, 1.15], [470, 196, 0.65], [820, 216, 0.7]];
  for (const [cx, cy, s] of clouds) {
    const drift = Math.sin(g.t * 0.12 + cx) * 14;
    for (const [ox, oy, r] of [[0, 0, 34], [-36, 6, 24], [38, 7, 26], [6, -14, 26]]) {
      ctx.beginPath();
      ctx.ellipse(cx + drift + ox * s, cy + oy * s, r * s * 1.5, r * s * 0.55, 0, 0, 6.29);
      ctx.fill();
    }
  }
  // Gulls wheeling over the water.
  ctx.strokeStyle = 'rgba(40,70,90,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const gx = 300 + i * 105 + Math.sin(g.t * 0.5 + i * 2) * 22;
    const gy = 150 + (i % 3) * 34 + Math.cos(g.t * 0.8 + i) * 8;
    const flap = Math.sin(g.t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 13, gy + flap);
    ctx.stroke();
  }
}

export function drawWater(ctx, g) {
  const W = 1280;
  const waterY = waterSurfaceY(g);

  // The harbor water itself: deep teal filling the lower half of the frame.
  const sea = ctx.createLinearGradient(0, waterY, 0, 720);
  sea.addColorStop(0, '#2a9db8');
  sea.addColorStop(0.25, '#12809a');
  sea.addColorStop(0.62, '#0a4d68');
  sea.addColorStop(1, '#062f4a');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(W, 720); ctx.lineTo(W, waterY);
  for (let x = W; x >= 0; x -= 16) {
    ctx.lineTo(x, waterY + Math.sin(x * 0.018 + g.t * 1.6) * 6 + Math.sin(x * 0.045 - g.t * 2.3) * 3);
  }
  ctx.closePath(); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.rect(0, waterY - 8, W, 720 - waterY + 8); ctx.clip();

  // Sunlight slanting down through the water.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const x0 = 200 + i * 150 + Math.sin(g.t * 0.4 + i) * 12;
    const grad = ctx.createLinearGradient(x0, waterY, x0 + 90, 700);
    grad.addColorStop(0, 'rgba(190,240,255,0.20)');
    grad.addColorStop(1, 'rgba(190,240,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x0, waterY);
    ctx.lineTo(x0 + 52, waterY);
    ctx.lineTo(x0 + 150, 706);
    ctx.lineTo(x0 + 40, 706);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Current bands inside the water.
  for (let band = 0; band < 5; band++) {
    ctx.strokeStyle = 'rgba(160,225,245,' + (0.13 - band * 0.018) + ')';
    ctx.lineWidth = 6 - band * 0.7;
    ctx.beginPath();
    const by = waterY + 44 + band * 52;
    for (let x = 0; x <= W; x += 24) {
      const y = by + Math.sin(x * 0.012 + g.t * (0.7 + band * 0.22) + band * 2) * 8;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The chosen fishing ground glows where Wren is casting.
  const glow = ctx.createRadialGradient(640, waterY + 90, 20, 640, waterY + 90, 360);
  glow.addColorStop(0, 'rgba(255,220,140,0.26)');
  glow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(240, waterY, 800, 300);

  // Sunken wreck silhouette on the harbor floor, lower left.
  drawWreckSilhouette(ctx, 372, 648, g.t);
  // Kelp rising from the harbor floor.
  for (let i = 0; i < 16; i++) {
    const kx = 60 + i * 80 + Math.sin(i * 7.3) * 22;
    const len = 52 + ((i * 53) % 78);
    ctx.strokeStyle = 'rgba(46,160,110,0.6)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(kx, 692);
    ctx.quadraticCurveTo(kx + Math.sin(g.t + i) * 12, 692 - len * 0.6,
      kx + Math.sin(g.t * 0.8 + i * 2) * 18, 692 - len);
    ctx.stroke();
    ctx.fillStyle = 'rgba(90,200,140,0.65)';
    ctx.beginPath();
    ctx.ellipse(kx + Math.sin(g.t + i) * 10, 692 - len * 0.55, 7, 13, 0.5, 0, 6.29);
    ctx.fill();
  }
  // Harbor floor: dark sand, shells, a starfish or two.
  const floor = ctx.createLinearGradient(0, 648, 0, 720);
  floor.addColorStop(0, 'rgba(120,96,58,0.0)');
  floor.addColorStop(0.4, 'rgba(110,88,52,0.55)');
  floor.addColorStop(1, 'rgba(84,66,40,0.9)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 648, W, 72);
  ctx.fillStyle = 'rgba(255,241,220,0.85)';
  for (let i = 0; i < 26; i++) {
    const sx = (i * 149 + 40) % 1280, sy = 664 + ((i * 37) % 20);
    ctx.beginPath(); ctx.arc(sx, sy, 3.4, Math.PI, 0); ctx.fill();
  }
  ctx.restore();

  // Ambient fish swimming under the surface, clearly inside the water.
  for (const a of g.ambient) {
    const y = Math.max(a.y, waterY + 34) + Math.sin(g.t * 1.4 + a.phase) * 6;
    drawFishShape(ctx, a.x, y, 46 * a.s, a.dir, a.hue, false, 0.55 + 0.3 * Math.sin(g.t * 3 + a.phase));
  }
  // Rising bubbles.
  ctx.fillStyle = 'rgba(220,246,255,0.7)';
  for (let i = 0; i < 36; i++) {
    const bx = (i * 173 + 60) % 1280;
    const by = 690 - ((i * 97 + g.t * (26 + (i % 5) * 9)) % 240);
    if (by < waterY + 16) continue;
    ctx.beginPath(); ctx.arc(bx, by, 1.6 + (i % 3), 0, 6.29); ctx.fill();
  }
  // Foam lip along the surface + sun sparkle on the wave tops.
  ctx.strokeStyle = 'rgba(240,253,255,0.95)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = waterY + Math.sin(x * 0.018 + g.t * 1.6) * 6 + Math.sin(x * 0.045 - g.t * 2.3) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,246,200,0.85)';
  for (let i = 0; i < 30; i++) {
    const sx = 280 + ((i * 131 + Math.floor(g.t * 30)) % 720);
    const sy = waterY + 10 + (i % 4) * 9;
    ctx.beginPath(); ctx.ellipse(sx, sy, 9, 2.2, 0, 0, 6.29); ctx.fill();
  }
  return waterY;
}

function drawWreckSilhouette(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.6) * 2);
  ctx.rotate(0.06); // resting on the harbor floor, keel down
  ctx.fillStyle = 'rgba(4,26,40,0.72)';
  ctx.beginPath();
  ctx.moveTo(-95, 0); ctx.lineTo(95, 0); ctx.lineTo(62, 34); ctx.lineTo(-58, 34);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-6, -78, 9, 80);
  ctx.fillRect(38, -58, 7, 60);
  ctx.beginPath();
  ctx.moveTo(4, -74); ctx.lineTo(52, -8); ctx.lineTo(4, -8); ctx.closePath();
  ctx.fillStyle = 'rgba(10,44,62,0.65)'; ctx.fill();
  ctx.restore();
}

export function drawFishShape(ctx, x, y, len, dir, color, glow, tailBeat) {
  const h = len * 0.36;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (glow) {
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.75);
    halo.addColorStop(0, 'rgba(255,236,170,0.55)');
    halo.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, len * 0.75, 0, 6.29); ctx.fill();
  }
  const beat = (tailBeat || 0) * len * 0.10;
  // Tail fin.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.66, -h * 0.95 + beat);
  ctx.lineTo(-len * 0.58, 0);
  ctx.lineTo(-len * 0.66, h * 0.95 + beat);
  ctx.closePath(); ctx.fill();
  // Body with a lit belly.
  const body = ctx.createLinearGradient(0, -h, 0, h);
  body.addColorStop(0, color);
  body.addColorStop(0.55, color);
  body.addColorStop(1, '#f7ead2');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 1.15, len * 0.34, -h * 0.55);
  ctx.quadraticCurveTo(len * 0.55, -h * 0.1, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.55, h * 0.1, len * 0.34, h * 0.55);
  ctx.quadraticCurveTo(-len * 0.1, h * 1.15, -len * 0.48, 0);
  ctx.closePath(); ctx.fill();
  // Dorsal + pectoral fins.
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -h * 0.82);
  ctx.quadraticCurveTo(len * 0.08, -h * 1.5, len * 0.24, -h * 0.6);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.55, -len * 0.12, -h * 0.82);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.12, h * 0.35);
  ctx.quadraticCurveTo(len * 0.3, h * 1.05, len * 0.05, h * 0.95);
  ctx.quadraticCurveTo(len * 0.02, h * 0.6, len * 0.12, h * 0.35);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Scale arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.012);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const sx = -len * 0.3 + col * len * 0.14 + (row % 2) * len * 0.07;
      const sy = -h * 0.45 + row * h * 0.45;
      ctx.beginPath(); ctx.arc(sx, sy, len * 0.075, 0.3, 2.8); ctx.stroke();
    }
  }
  // Gill + eye + mouth.
  ctx.strokeStyle = 'rgba(20,40,55,0.55)';
  ctx.lineWidth = Math.max(1.4, len * 0.016);
  ctx.beginPath(); ctx.arc(len * 0.3, 0, h * 0.62, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(len * 0.4, -h * 0.22, Math.max(2, len * 0.045), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.415, -h * 0.27, Math.max(0.8, len * 0.016), 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,55,0.7)';
  ctx.beginPath(); ctx.arc(len * 0.5, h * 0.08, len * 0.05, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawHouse(ctx, x, baseY, w, h, wall, roof, lit, t, seed) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, baseY - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  ctx.fillRect(x + w - 9, baseY - h, 9, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 7, baseY - h);
  ctx.lineTo(x + w / 2, baseY - h - w * 0.42);
  ctx.lineTo(x + w + 7, baseY - h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 7, baseY - h); ctx.lineTo(x + w / 2, baseY - h - w * 0.42);
  ctx.stroke();
  ctx.fillStyle = '#8a5a44';
  ctx.fillRect(x + w * 0.68, baseY - h - w * 0.34, 10, 22);
  const cols = Math.max(1, Math.floor(w / 30));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < Math.floor(h / 36); j++) {
      const wx = x + 9 + i * 30, wy = baseY - h + 14 + j * 36;
      const on = lit && ((seed + i * 3 + j * 7) % 3 !== 0);
      ctx.fillStyle = on ? '#ffd98a' : '#33566b';
      ctx.fillRect(wx, wy, 15, 20);
      ctx.strokeStyle = 'rgba(60,35,20,0.8)'; ctx.lineWidth = 1.4;
      ctx.strokeRect(wx, wy, 15, 20);
      ctx.beginPath(); ctx.moveTo(wx + 7.5, wy); ctx.lineTo(wx + 7.5, wy + 20); ctx.stroke();
    }
  }
  ctx.fillStyle = '#5b3a29';
  ctx.fillRect(x + w / 2 - 9, baseY - 34, 18, 34);
}

export function drawTown(ctx, g) {
  const baseY = 404;
  // Far shore hills behind the town.
  ctx.fillStyle = '#8fae7d';
  ctx.beginPath();
  ctx.moveTo(0, 404);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 330 + Math.sin(x * 0.008 + 2) * 24);
  ctx.lineTo(1280, 404); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 360);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 322 + Math.sin(x * 0.008 + 2) * 24);
  ctx.lineTo(1280, 372); ctx.lineTo(0, 384); ctx.closePath(); ctx.fill();
  // Sandy shore the town stands on.
  const shore = ctx.createLinearGradient(0, 378, 0, 416);
  shore.addColorStop(0, '#e8c48c'); shore.addColorStop(1, '#c99a63');
  ctx.fillStyle = shore;
  ctx.fillRect(0, 380, 1280, 34);

  // Back row of harbor houses.
  const back = [
    [250, 74, 96, '#e8c39a', '#9c4a2f'], [330, 62, 78, '#d9a878', '#7c4a63'],
    [700, 70, 104, '#e5b98c', '#8c3f39'], [778, 58, 82, '#cfa06f', '#5d6e8c'],
    [930, 76, 98, '#e8c39a', '#9c4a2f'],
  ];
  back.forEach((hs, i) => drawHouse(ctx, hs[0], baseY - 16, hs[1], hs[2], hs[3], hs[4], true, g.t, i + 2));

  // The harbor bell tower — Pell's post, the day's deadline made stone.
  const bx = 428;
  ctx.fillStyle = '#b8a58e';
  ctx.fillRect(bx, 252, 56, 152);
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(bx + 44, 252, 12, 152);
  ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.lineWidth = 1;
  for (let y = 270; y < 400; y += 22) { ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + 56, y); ctx.stroke(); }
  ctx.fillStyle = '#6e3b4e';
  ctx.beginPath(); ctx.moveTo(bx - 8, 252); ctx.lineTo(bx + 28, 198); ctx.lineTo(bx + 64, 252); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1e2e';
  roundRect(ctx, bx + 10, 258, 36, 52, 16); ctx.fill();
  const bellSwing = Math.sin(g.t * (g.dayOver ? 3.2 : 0.7)) * (g.dayOver ? 0.4 : 0.08);
  ctx.save();
  ctx.translate(bx + 28, 264); ctx.rotate(bellSwing);
  const bellGrad = ctx.createLinearGradient(-16, 0, 16, 0);
  bellGrad.addColorStop(0, '#8a6a2f'); bellGrad.addColorStop(0.5, '#f2cd72'); bellGrad.addColorStop(1, '#8a6a2f');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-15, 26, -18, 38); ctx.lineTo(18, 38);
  ctx.quadraticCurveTo(15, 26, 7, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 42, 5, 0, 6.29); ctx.fill();
  ctx.restore();
  txt(ctx, 'HARBOR', bx + 28, 324, 10.5, '#fff3d6', 'center', 800);
  txt(ctx, 'BELL', bx + 28, 338, 10.5, '#fff3d6', 'center', 800);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(bx + 20, 352, 16, 22);
  ctx.strokeStyle = '#5b3a29'; ctx.strokeRect(bx + 20, 352, 16, 22);

  // Front houses + market stalls with striped awnings along the shore.
  drawHouse(ctx, 262, baseY, 92, 118, '#f0d0a8', '#a34a2e', true, g.t, 5);
  drawHouse(ctx, 880, baseY, 96, 126, '#eed3ac', '#7c4a63', true, g.t, 8);
  drawStall(ctx, 700, baseY, 'MAMA SURI', '#c94f4f', g.t);
  drawStall(ctx, 806, baseY, 'SHELL BANK', '#2e7d6b', g.t);
  drawStall(ctx, 356, baseY, 'BAIT & NETS', '#38618c', g.t);

  // Lantern strings over the shore street — Fenn lit forty of them.
  for (let s = 0; s < 3; s++) {
    const y0 = 292 + s * 8, x0 = 270 + s * 30, x1 = 1010 - s * 24;
    ctx.strokeStyle = 'rgba(70,45,30,0.65)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(640, y0 + 46, x1, y0 - 6); ctx.stroke();
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const lx = lerp(lerp(x0, 640, t), lerp(640, x1, t), t);
      const ly = lerp(lerp(y0, y0 + 46, t), lerp(y0 + 46, y0 - 6, t), t);
      const flicker = 0.75 + 0.25 * Math.sin(g.t * 6 + i * 2.4 + s);
      const halo = ctx.createRadialGradient(lx, ly + 8, 1, lx, ly + 8, 17);
      halo.addColorStop(0, 'rgba(255,205,110,' + 0.75 * flicker + ')');
      halo.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(lx, ly + 8, 17, 0, 6.29); ctx.fill();
      ctx.fillStyle = ['#ff9e57', '#ffd166', '#ef6f6c'][i % 3];
      roundRect(ctx, lx - 4.5, ly + 2, 9, 12, 4); ctx.fill();
    }
  }
}

// Captain Yara's boat riding the harbor water, left of the pier.
export function drawBoat(ctx, g) {
  const waterY = waterSurfaceY(g);
  ctx.save();
  ctx.translate(368, waterY + 4 + Math.sin(g.t * 1.3) * 3);
  ctx.rotate(Math.sin(g.t * 1.1) * 0.03);
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(-72, 0); ctx.lineTo(72, 0); ctx.lineTo(46, 30); ctx.lineTo(-46, 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96603a'; ctx.fillRect(-72, -8, 144, 10);
  ctx.fillStyle = '#5b3a29'; ctx.fillRect(-3, -92, 6, 86);
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath(); ctx.moveTo(4, -90); ctx.lineTo(50, -12); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e9dcc2';
  ctx.beginPath(); ctx.moveTo(-4, -84); ctx.lineTo(-40, -12); ctx.lineTo(-4, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.moveTo(3, -92); ctx.lineTo(26, -86); ctx.lineTo(3, -79); ctx.closePath(); ctx.fill();
  txt(ctx, 'YARA\u2019S HOPE', 0, 16, 11, '#ffe9c4', 'center', 800);
  ctx.restore();
  // Wake rings around the hull.
  ctx.strokeStyle = 'rgba(235,252,255,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const rr = 60 + i * 26 + Math.sin(g.t * 2 + i) * 4;
    ctx.beginPath(); ctx.ellipse(368, waterY + 30, rr, rr * 0.16, 0, 0, 6.29); ctx.stroke();
  }
}

function drawStall(ctx, x, baseY, label, color, t) {
  ctx.fillStyle = '#8a5a36';
  ctx.fillRect(x, baseY - 52, 92, 52);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(x - 4, baseY - 58, 100, 9);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f7ead2' : color;
    ctx.beginPath();
    ctx.moveTo(x - 8 + i * 18, baseY - 58);
    ctx.lineTo(x + 2 + i * 18, baseY - 92);
    ctx.lineTo(x + 20 + i * 18, baseY - 92);
    ctx.lineTo(x + 10 + i * 18, baseY - 58);
    ctx.closePath(); ctx.fill();
  }
  // Fish laid out on the counter, still dripping.
  for (let i = 0; i < 3; i++) {
    drawFishShape(ctx, x + 20 + i * 28, baseY - 66, 34, i % 2 ? -1 : 1, ['#7fb3d5', '#f2a65a', '#95d5b2'][i], false, 0);
  }
  txt(ctx, label, x + 46, baseY - 34, 11, '#ffe9c4', 'center', 800);
  txt(ctx, '· shells ·', x + 46, baseY - 16, 10, 'rgba(255,233,196,0.75)', 'center', 600);
}

export function drawPier(ctx, g) {
  // The long pier Piotr nailed twice, out over the water: Wren and Marlowe
  // fish from it into the harbor below.
  const deckY = 428;
  ctx.fillStyle = '#5f3f24';
  for (const px of [520, 600, 690, 780, 880]) ctx.fillRect(px, deckY + 12, 13, 132);
  ctx.strokeStyle = 'rgba(95,63,36,0.8)'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(526, deckY + 120); ctx.lineTo(606, deckY + 18);
  ctx.moveTo(786, deckY + 120); ctx.lineTo(706, deckY + 18);
  ctx.stroke();
  // Waterline foam where the posts meet the harbor.
  const waterY = waterSurfaceY(g);
  ctx.strokeStyle = 'rgba(235,252,255,0.6)'; ctx.lineWidth = 2;
  for (const px of [520, 600, 690, 780, 880]) {
    ctx.beginPath(); ctx.ellipse(px + 6, waterY + 8, 22, 5, 0, 0, 6.29); ctx.stroke();
  }
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(500, deckY, 420, 14);
  ctx.fillStyle = '#96683e';
  for (let x = 504; x < 916; x += 26) ctx.fillRect(x, deckY, 20, 14);
  ctx.fillStyle = 'rgba(255,240,210,0.35)';
  ctx.fillRect(500, deckY, 420, 3);
  // Crates, barrels, a coiled rope, the day's catch bucket.
  ctx.fillStyle = '#a9743f'; ctx.fillRect(502, deckY - 30, 30, 30);
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 2; ctx.strokeRect(502, deckY - 30, 30, 30);
  ctx.beginPath();
  ctx.moveTo(502, deckY - 30); ctx.lineTo(532, deckY);
  ctx.moveTo(532, deckY - 30); ctx.lineTo(502, deckY);
  ctx.stroke();
  ctx.fillStyle = '#8a5a36';
  ctx.beginPath(); ctx.ellipse(884, deckY - 18, 17, 19, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#5f3f24';
  ctx.beginPath(); ctx.ellipse(884, deckY - 30, 17, 5, 0, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(884, deckY - 6, 17, 5, 0, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(668, deckY - 8, 15, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.arc(668, deckY - 8, 9, 0, 6.29); ctx.stroke();
  // Bucket with the unsold catch tails sticking out.
  ctx.fillStyle = '#38618c';
  ctx.beginPath();
  ctx.moveTo(618, deckY - 30); ctx.lineTo(652, deckY - 30);
  ctx.lineTo(646, deckY); ctx.lineTo(624, deckY);
  ctx.closePath(); ctx.fill();
  const tails = Math.min(4, g.catchLog.filter((c) => !c.sold).length);
  for (let i = 0; i < tails; i++) {
    ctx.fillStyle = ['#7fb3d5', '#f2a65a', '#95d5b2', '#e9c46a'][i];
    ctx.beginPath();
    ctx.moveTo(626 + i * 7, deckY - 28); ctx.lineTo(620 + i * 7, deckY - 48); ctx.lineTo(634 + i * 7, deckY - 46);
    ctx.closePath(); ctx.fill();
  }
}

export function drawWren(ctx, g) {
  const x = 545, feetY = 428;
  const lean = g.phase === 'fight' ? -0.16 - g.tension * 0.0016 : (g.charging ? -0.22 : -0.05);
  ctx.save();
  ctx.translate(x, feetY);
  ctx.rotate(lean);
  // Boots + legs.
  ctx.fillStyle = '#3d2c22';
  ctx.fillRect(-13, -34, 10, 34); ctx.fillRect(4, -34, 10, 34);
  ctx.fillRect(-16, -6, 16, 7); ctx.fillRect(3, -6, 16, 7);
  // Long teal coat, warm scarf — Wren reads at thumbnail size.
  const coat = ctx.createLinearGradient(0, -104, 0, -30);
  coat.addColorStop(0, '#14707e'); coat.addColorStop(1, '#0b4a5c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -30); ctx.lineTo(-13, -96); ctx.quadraticCurveTo(0, -106, 14, -96);
  ctx.lineTo(19, -30); ctx.quadraticCurveTo(0, -22, -17, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b04e';
  ctx.fillRect(-3, -96, 6, 58);
  ctx.fillStyle = '#e4572e';
  roundRect(ctx, -13, -104, 27, 11, 5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -96); ctx.lineTo(26 + Math.sin(g.t * 3) * 4, -74); ctx.lineTo(14, -70); ctx.lineTo(4, -92); ctx.closePath(); ctx.fill();
  // Head, hair, wide hat.
  ctx.fillStyle = '#f2c094';
  ctx.beginPath(); ctx.arc(1, -116, 13, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#4a2c1a';
  ctx.beginPath(); ctx.arc(-3, -118, 13, Math.PI * 0.85, Math.PI * 1.95); ctx.fill();
  ctx.fillRect(-15, -118, 7, 26);
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(8, -117, 2, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#b06a3b'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(9, -110, 4.5, 0.2, 1.7); ctx.stroke();
  ctx.fillStyle = '#e9a13b';
  ctx.beginPath(); ctx.ellipse(0, -128, 24, 6, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -129, 13, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c94f4f'; ctx.fillRect(-13, -133, 26, 5);
  // Arms to the rod grip.
  ctx.strokeStyle = '#0e5a6b'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8, -90); ctx.lineTo(34, -76); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -82); ctx.lineTo(26, -66); ctx.stroke();
  ctx.fillStyle = '#f2c094';
  ctx.beginPath(); ctx.arc(35, -76, 5.5, 0, 6.29); ctx.fill();
  ctx.restore();

  // The rod: bent by tension, tip returned for the line down to the water.
  const gripX = x + 36, gripY = feetY - 76;
  const bend = g.phase === 'fight' ? g.tension * 0.55 : (g.charging ? -g.charge * 34 : 8);
  const tipX = gripX + 118 + Math.sin(g.aimAngle) * 40;
  const tipY = gripY - 128 + bend * 0.55;
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 16, gripY + 14);
  ctx.quadraticCurveTo(gripX + 62, gripY - 84 + bend, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#96683e'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(gripX + 30, gripY - 44 + bend * 0.5);
  ctx.quadraticCurveTo(gripX + 82, gripY - 104 + bend * 0.8, tipX, tipY);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(gripX + 8, gripY - 4, 9, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#7a5a24'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(gripX + 8, gripY - 4, 9, 0, 6.29); ctx.stroke();
  ctx.fillStyle = 'rgba(6,26,38,0.82)';
  roundRect(ctx, x - 96, feetY - 132, 62, 22, 7); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.2; ctx.stroke();
  txt(ctx, 'WREN', x - 65, feetY - 120, 12.5, '#fff3d6', 'center', 900);
  return { x: tipX, y: tipY };
}

export function drawMarlowe(ctx, g) {
  const x = 842, feetY = 428;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.fillStyle = '#33302e';
  ctx.fillRect(-12, -32, 10, 32); ctx.fillRect(3, -32, 10, 32);
  const coat = ctx.createLinearGradient(0, -100, 0, -28);
  coat.addColorStop(0, '#6e3b4e'); coat.addColorStop(1, '#4a2436');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-18, -28); ctx.lineTo(-14, -92); ctx.quadraticCurveTo(0, -102, 15, -92);
  ctx.lineTo(20, -28); ctx.quadraticCurveTo(0, -20, -18, -28);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9c8a9';
  ctx.beginPath(); ctx.arc(0, -112, 13, 0, 6.29); ctx.fill();
  // Great grey beard.
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(-11, -108); ctx.quadraticCurveTo(0, -66, 12, -108);
  ctx.quadraticCurveTo(4, -98, -4, -98); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(6, -114, 2, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath(); ctx.ellipse(0, -124, 22, 5.5, 0.06, 0, 6.29); ctx.fill();
  ctx.fillRect(-12, -140, 24, 17);
  ctx.strokeStyle = '#55293d'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8, -86); ctx.lineTo(34, -72); ctx.stroke();
  ctx.restore();
  // His rod out over the water, line down, a small fish already on it.
  const waterY = waterSurfaceY(g);
  ctx.strokeStyle = '#5f3f24'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 28, feetY - 68);
  ctx.quadraticCurveTo(x + 88, feetY - 140, x + 130, feetY - 178); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 130, feetY - 178);
  ctx.quadraticCurveTo(x + 138, waterY - 60, x + 134, waterY + 26); ctx.stroke();
  drawFishShape(ctx, x + 134, waterY + 48, 54, -1, '#7fb3d5', false, Math.sin(g.t * 6));
  ctx.strokeStyle = 'rgba(235,252,255,0.8)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(x + 134, waterY + 8, 30, 7, 0, 0, 6.29); ctx.stroke();
  ctx.fillStyle = 'rgba(6,26,38,0.82)';
  roundRect(ctx, x - 140, feetY - 132, 104, 22, 7); ctx.fill();
  ctx.strokeStyle = '#ffb3c1'; ctx.lineWidth = 1.2; ctx.stroke();
  txt(ctx, 'OLD MARLOWE', x - 88, feetY - 120, 12, '#ffe3ea', 'center', 900);
}
