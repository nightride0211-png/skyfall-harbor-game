// Painterly canvas art for SKYFALL HARBOR: one light source (the sun shining
// through the hanging sea), warm town below, cool water above, depth layers
// of rooftops, pier, lanterns and the dry seabed the harbor sits on.

import { clamp, lerp } from './config.js';
import { seaSurfaceY } from './world.js';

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

export function drawSkyAndSea(ctx, g) {
  const W = 1280, H = 720;
  const air = ctx.createLinearGradient(0, 0, 0, H);
  air.addColorStop(0, '#7fc4bd');
  air.addColorStop(0.34, '#cfe8d8');
  air.addColorStop(0.62, '#f7e3b0');
  air.addColorStop(1, '#e8b478');
  ctx.fillStyle = air;
  ctx.fillRect(0, 0, W, H);

  // Sun seen through the water: one warm source, high centre-left.
  const sun = ctx.createRadialGradient(520, 90, 10, 520, 90, 430);
  sun.addColorStop(0, 'rgba(255,244,190,0.95)');
  sun.addColorStop(0.25, 'rgba(255,226,150,0.45)');
  sun.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, 560);

  const seaY = seaSurfaceY(g);
  // Light rays slanting down from the hanging sea.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const x0 = 180 + i * 155 + Math.sin(g.t * 0.4 + i) * 14;
    const grad = ctx.createLinearGradient(x0, seaY, x0 + 120, 620);
    grad.addColorStop(0, 'rgba(190,240,255,0.20)');
    grad.addColorStop(1, 'rgba(190,240,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x0, seaY - 10);
    ctx.lineTo(x0 + 58, seaY - 10);
    ctx.lineTo(x0 + 190, 630);
    ctx.lineTo(x0 + 60, 630);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // The ocean ceiling itself: deep teal, wavy underside, layered currents.
  const sea = ctx.createLinearGradient(0, 0, 0, seaY + 30);
  sea.addColorStop(0, '#062f4a');
  sea.addColorStop(0.55, '#0a4d68');
  sea.addColorStop(0.88, '#12809a');
  sea.addColorStop(1, '#37b6c9');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, seaY);
  for (let x = W; x >= 0; x -= 16) {
    ctx.lineTo(x, seaY + Math.sin(x * 0.018 + g.t * 1.6) * 9 + Math.sin(x * 0.045 - g.t * 2.3) * 4);
  }
  ctx.closePath(); ctx.fill();

  // Current bands inside the water.
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, seaY + 14); ctx.clip();
  for (let band = 0; band < 5; band++) {
    ctx.strokeStyle = 'rgba(160,225,245,' + (0.10 + band * 0.035) + ')';
    ctx.lineWidth = 7 - band;
    ctx.beginPath();
    const by = 36 + band * (seaY / 5.2);
    for (let x = 0; x <= W; x += 24) {
      const y = by + Math.sin(x * 0.012 + g.t * (0.7 + band * 0.22) + band * 2) * 10;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Reef tint: the chosen sky-reef glows where Wren is fishing.
  const reefGlow = ctx.createRadialGradient(640, seaY - 60, 20, 640, seaY - 60, 360);
  reefGlow.addColorStop(0, 'rgba(255,220,140,0.28)');
  reefGlow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = reefGlow;
  ctx.fillRect(240, 0, 800, seaY + 16);
  // Upside-down wreck silhouette, upper right of the sea.
  drawWreckSilhouette(ctx, 1010, 78, g.t);
  // Hanging kelp curtains.
  for (let i = 0; i < 16; i++) {
    const kx = 60 + i * 80 + Math.sin(i * 7.3) * 22;
    const len = 46 + ((i * 53) % 70);
    ctx.strokeStyle = 'rgba(46,160,110,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(kx, seaY - 6);
    ctx.quadraticCurveTo(kx + Math.sin(g.t + i) * 12, seaY + len * 0.6, kx + Math.sin(g.t * 0.8 + i * 2) * 18, seaY + len);
    ctx.stroke();
    ctx.fillStyle = 'rgba(90,200,140,0.6)';
    ctx.beginPath(); ctx.ellipse(kx + Math.sin(g.t + i) * 10, seaY + len * 0.55, 7, 13, 0.5, 0, 6.29); ctx.fill();
  }
  ctx.restore();

  // Ambient fish silhouettes swimming in the ceiling sea.
  for (const a of g.ambient) {
    const y = Math.min(a.y, seaY - 26) + Math.sin(g.t * 1.4 + a.phase) * 6;
    drawFishShape(ctx, a.x, y, 44 * a.s, a.dir, a.hue, false, 0.55 + 0.3 * Math.sin(g.t * 3 + a.phase));
  }
  // Foam lip along the underside + falling droplets (it rains fish-water).
  ctx.strokeStyle = 'rgba(235,252,255,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = seaY + Math.sin(x * 0.018 + g.t * 1.6) * 9 + Math.sin(x * 0.045 - g.t * 2.3) * 4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(200,240,255,0.75)';
  for (let i = 0; i < 42; i++) {
    const dx = (i * 173 + ((g.t * (60 + (i % 5) * 22)) % 720)) % 1280;
    const dy = seaY + 14 + ((i * 97 + g.t * (90 + (i % 7) * 26)) % 330);
    ctx.beginPath(); ctx.ellipse(dx, dy, 1.6, 4.2, 0, 0, 6.29); ctx.fill();
  }
  return seaY;
}

function drawWreckSilhouette(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.6) * 4);
  ctx.rotate(Math.PI); // it sank upward: keel to the sky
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
  // Roof with a drip edge — everything here is built for water from above.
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
  // Chimney with a tiny fishing net hung to dry.
  ctx.fillStyle = '#8a5a44';
  ctx.fillRect(x + w * 0.68, baseY - h - w * 0.34, 10, 22);
  // Windows, some lit.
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
  const baseY = 612;
  // Far dry-seabed hills.
  ctx.fillStyle = '#c99a63';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 520 + Math.sin(x * 0.008 + 2) * 26);
  ctx.lineTo(1280, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 548);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 512 + Math.sin(x * 0.008 + 2) * 26);
  ctx.lineTo(1280, 560); ctx.lineTo(0, 580); ctx.closePath(); ctx.fill();

  // Back row of harbor houses.
  const back = [
    [250, 74, 96, '#e8c39a', '#9c4a2f'], [330, 62, 78, '#d9a878', '#7c4a63'],
    [700, 70, 104, '#e5b98c', '#8c3f39'], [778, 58, 82, '#cfa06f', '#5d6e8c'],
    [930, 76, 98, '#e8c39a', '#9c4a2f'],
  ];
  back.forEach((hs, i) => drawHouse(ctx, hs[0], baseY - 18, hs[1], hs[2], hs[3], hs[4], true, g.t, i + 2));

  // The Drowning Bell tower — Pell's post, the day's deadline made stone.
  const bx = 428;
  ctx.fillStyle = '#b8a58e';
  ctx.fillRect(bx, 392, 56, 202);
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(bx + 44, 392, 12, 202);
  ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.lineWidth = 1;
  for (let y = 410; y < 590; y += 22) { ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + 56, y); ctx.stroke(); }
  ctx.fillStyle = '#6e3b4e';
  ctx.beginPath(); ctx.moveTo(bx - 8, 392); ctx.lineTo(bx + 28, 338); ctx.lineTo(bx + 64, 392); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1e2e';
  roundRect(ctx, bx + 10, 398, 36, 52, 16); ctx.fill();
  const bellSwing = Math.sin(g.t * (g.dayOver ? 3.2 : 0.7)) * (g.dayOver ? 0.4 : 0.08);
  ctx.save();
  ctx.translate(bx + 28, 404); ctx.rotate(bellSwing);
  const bellGrad = ctx.createLinearGradient(-16, 0, 16, 0);
  bellGrad.addColorStop(0, '#8a6a2f'); bellGrad.addColorStop(0.5, '#f2cd72'); bellGrad.addColorStop(1, '#8a6a2f');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-15, 26, -18, 38); ctx.lineTo(18, 38);
  ctx.quadraticCurveTo(15, 26, 7, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 42, 5, 0, 6.29); ctx.fill();
  ctx.restore();
  txt(ctx, 'DROWNING', bx + 28, 462, 10.5, '#fff3d6', 'center', 800);
  txt(ctx, 'BELL', bx + 28, 476, 10.5, '#fff3d6', 'center', 800);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(bx + 20, 492, 16, 22);
  ctx.strokeStyle = '#5b3a29'; ctx.strokeRect(bx + 20, 492, 16, 22);

  // Front houses + market stalls with striped awnings.
  drawHouse(ctx, 262, baseY, 92, 118, '#f0d0a8', '#a34a2e', true, g.t, 5);
  drawHouse(ctx, 880, baseY, 96, 126, '#eed3ac', '#7c4a63', true, g.t, 8);
  drawStall(ctx, 700, baseY, 'MAMA SURI', '#c94f4f', g.t);
  drawStall(ctx, 806, baseY, 'SHELL BANK', '#2e7d6b', g.t);
  drawStall(ctx, 356, baseY, 'BAIT & NETS', '#38618c', g.t);

  // Stranded boat on the dry bed, waiting for the sky to fall.
  ctx.save();
  ctx.translate(985, 588); ctx.rotate(-0.05);
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(-72, 0); ctx.lineTo(72, 0); ctx.lineTo(46, 30); ctx.lineTo(-46, 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96603a'; ctx.fillRect(-72, -8, 144, 10);
  ctx.fillStyle = '#5b3a29'; ctx.fillRect(-3, -86, 6, 80);
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath(); ctx.moveTo(4, -84); ctx.lineTo(48, -12); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill();
  txt(ctx, 'YARA\u2019S HOPE', 0, 16, 11, '#ffe9c4', 'center', 800);
  ctx.restore();

  // Lantern strings across the street — Fenn lit forty of them.
  for (let s = 0; s < 3; s++) {
    const y0 = 452 + s * 8, x0 = 270 + s * 30, x1 = 1010 - s * 24;
    ctx.strokeStyle = 'rgba(70,45,30,0.65)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(640, y0 + 52, x1, y0 - 6); ctx.stroke();
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const lx = lerp(lerp(x0, 640, t), lerp(640, x1, t), t);
      const ly = lerp(lerp(y0, y0 + 52, t), lerp(y0 + 52, y0 - 6, t), t);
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

  // Dry seabed foreground: cracked sand, shells, puddles of fallen sky-water.
  const ground = ctx.createLinearGradient(0, 600, 0, 720);
  ground.addColorStop(0, '#d9a86c'); ground.addColorStop(1, '#a9763f');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 604, 1280, 116);
  ctx.strokeStyle = 'rgba(120,78,40,0.5)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const cx = (i * 211) % 1280, cy = 622 + ((i * 67) % 78);
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 26, cy + 7); ctx.lineTo(cx + 44, cy + 2); ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const px = 300 + i * 118, py = 634 + (i % 3) * 22;
    const pud = ctx.createRadialGradient(px, py, 2, px, py, 42);
    pud.addColorStop(0, 'rgba(170,225,245,0.85)');
    pud.addColorStop(1, 'rgba(120,190,220,0.15)');
    ctx.fillStyle = pud;
    ctx.beginPath(); ctx.ellipse(px, py, 44, 9, 0, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#fff1dc';
  for (let i = 0; i < 30; i++) {
    const sx = (i * 149 + 40) % 1280, sy = 618 + ((i * 83) % 88);
    ctx.beginPath(); ctx.arc(sx, sy, 3.4, Math.PI, 0); ctx.fill();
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
  // The tall pier Piotr nailed twice: Wren fishes from its end, Marlowe beside.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(500, 548, 420, 14);
  ctx.fillStyle = '#96683e';
  for (let x = 504; x < 916; x += 26) ctx.fillRect(x, 548, 20, 14);
  ctx.fillStyle = '#5f3f24';
  for (const px of [520, 600, 690, 780, 880]) ctx.fillRect(px, 562, 13, 58);
  ctx.strokeStyle = 'rgba(95,63,36,0.8)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(526, 618); ctx.lineTo(606, 566); ctx.moveTo(786, 618); ctx.lineTo(706, 566); ctx.stroke();
  // Crates, barrels, a coiled rope, the day's catch bucket.
  ctx.fillStyle = '#a9743f'; ctx.fillRect(516, 516, 34, 32);
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 2; ctx.strokeRect(516, 516, 34, 32);
  ctx.beginPath(); ctx.moveTo(516, 516); ctx.lineTo(550, 548); ctx.moveTo(550, 516); ctx.lineTo(516, 548); ctx.stroke();
  ctx.fillStyle = '#8a5a36';
  ctx.beginPath(); ctx.ellipse(884, 530, 17, 19, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#5f3f24';
  ctx.beginPath(); ctx.ellipse(884, 518, 17, 5, 0, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(884, 542, 17, 5, 0, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(668, 540, 15, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.arc(668, 540, 9, 0, 6.29); ctx.stroke();
  // Bucket with the unsold catch tails sticking out.
  ctx.fillStyle = '#38618c';
  ctx.beginPath(); ctx.moveTo(618, 518); ctx.lineTo(652, 518); ctx.lineTo(646, 548); ctx.lineTo(624, 548); ctx.closePath(); ctx.fill();
  const tails = Math.min(4, g.catchLog.filter((c) => !c.sold).length);
  for (let i = 0; i < tails; i++) {
    ctx.fillStyle = ['#7fb3d5', '#f2a65a', '#95d5b2', '#e9c46a'][i];
    ctx.beginPath();
    ctx.moveTo(626 + i * 7, 520); ctx.lineTo(620 + i * 7, 500); ctx.lineTo(634 + i * 7, 502);
    ctx.closePath(); ctx.fill();
  }
}

export function drawWren(ctx, g, rodTip) {
  const x = 585, feetY = 548;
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

  // The rod: bent by tension, tip returned for the line.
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
  const x = 842, feetY = 548;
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
  ctx.beginPath(); ctx.arc(-6, -114, 2, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath(); ctx.ellipse(0, -124, 22, 5.5, 0.06, 0, 6.29); ctx.fill();
  ctx.fillRect(-12, -140, 24, 17);
  ctx.strokeStyle = '#55293d'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -86); ctx.lineTo(-34, -72); ctx.stroke();
  ctx.restore();
  // His rod, line up into the sea, a small fish already on it.
  ctx.strokeStyle = '#5f3f24'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 30, feetY - 70);
  ctx.quadraticCurveTo(x - 86, feetY - 150, x - 128, feetY - 196); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,250,255,0.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - 128, feetY - 196);
  ctx.quadraticCurveTo(x - 120, feetY - 260, x - 132, seaSurfaceY(g) + 30); ctx.stroke();
  drawFishShape(ctx, x - 132, seaSurfaceY(g) + 52, 52, -1, '#7fb3d5', false, Math.sin(g.t * 6));
  ctx.fillStyle = 'rgba(6,26,38,0.82)';
  roundRect(ctx, x + 34, feetY - 132, 104, 22, 7); ctx.fill();
  ctx.strokeStyle = '#ffb3c1'; ctx.lineWidth = 1.2; ctx.stroke();
  txt(ctx, 'OLD MARLOWE', x + 86, feetY - 120, 12, '#ffe3ea', 'center', 900);
}
