// Frame composition for TIDEFALL HARBOR: sky, town, water filling the lower
// half, pier, the line, the fish, then the dense panels over it all.
// Screenshot 1 must read with the text muted: fisher on a pier, rod bent,
// line down into the water, giant fish leaping at the surface.

import { clamp } from './config.js';
import { reef, bait, waterSurfaceY } from './world.js';
import { txt, bar, roundRect, drawSky, drawTown, drawWater, drawBoat, drawTitleSign, drawPier, drawWren, drawMarlowe, drawFishShape } from './art.js';
import {
  drawTopBar, drawFooter, drawMessageBar, drawLeftPanel, drawRightPanel,
  drawFightHud, drawMoveCallout, drawBanner, drawMarket, drawLogbook, drawSummary,
} from './panels.js';

export function drawGame(ctx, g) {
  g.buttons = [];
  drawSky(ctx, g);
  drawTown(ctx, g);
  const waterY = drawWater(ctx, g);
  drawBoat(ctx, g);
  drawPier(ctx, g);
  drawMarlowe(ctx, g);
  const rodTip = drawWren(ctx, g);
  if (g.screen === 'fish') drawFishingAction(ctx, g, rodTip, waterY);
  if (g.screen === 'fish') drawTitleSign(ctx, g);
  drawParticles(ctx, g);
  drawLeftPanel(ctx, g);
  drawRightPanel(ctx, g);
  if (g.screen === 'market') drawMarket(ctx, g);
  if (g.screen === 'log') drawLogbook(ctx, g);
  if (g.screen === 'summary') drawSummary(ctx, g);
  if (g.screen === 'fish') {
    drawFightHud(ctx, g);
    drawMessageBar(ctx, g);
  }
  drawMoveCallout(ctx, g);
  drawBanner(ctx, g);
  drawTopBar(ctx, g);
  drawFooter(ctx, g);
}

function drawParticles(ctx, g) {
  for (const p of g.particles) {
    ctx.globalAlpha = clamp(1 - p.t / p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLine(ctx, from, to, sag, color) {
  ctx.strokeStyle = color || 'rgba(245,252,255,0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + sag, to.x, to.y);
  ctx.stroke();
}

function drawFishingAction(ctx, g, rodTip, waterY) {
  // Fishing-ground name plate over the water (not during a fight,
  // when the fish itself is the headline and the right panel names the reef).
  const r = reef(g);
  if (g.phase !== 'fight' && g.phase !== 'landed') {
  ctx.fillStyle = 'rgba(6,26,38,0.78)';
  roundRect(ctx, 640 - 170, waterY - 52, 340, 30, 9); ctx.fill();
  ctx.strokeStyle = r.hue; ctx.lineWidth = 1.6; ctx.stroke();
  txt(ctx, '▼ ' + r.name.toUpperCase() + ' · ' + r.depth + ' · danger ' + '◆'.repeat(r.danger),
    640, waterY - 36, 13.5, '#fff3d6', 'center', 900);
  }

  if (g.phase === 'aim') {
    // Dotted cast arc preview + charge meter.
    const power = 520 + (g.charging ? g.charge : 0.45) * 620;
    let px = 581, py = 352;
    let vx = Math.sin(g.aimAngle) * power * 0.38, vy = -Math.cos(g.aimAngle) * power * 0.58;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 30; i++) {
      const dt = 0.055;
      vy += 520 * dt; px += vx * dt; py += vy * dt;
      if (vy > 0 && py >= waterY) break;
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(px, py, 3, 0, 6.29); ctx.fill(); }
    }
    // Landing ring where the cast will splash down.
    ctx.strokeStyle = 'rgba(255,233,168,0.95)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(px, waterY + 6, 26, 7, 0, 0, 6.29); ctx.stroke();
    drawLine(ctx, rodTip, { x: 600, y: 392 }, 26);
    drawFishShape(ctx, 612, 398, 34, 1, '#f2a65a', false, Math.sin(g.t * 7));
    if (g.charging) {
      panel2(ctx, 500, 596, 280, 40);
      txt(ctx, 'CAST POWER', 640, 608, 11, '#8fe3ff', 'center', 900);
      bar(ctx, 520, 618, 240, 12, g.charge, g.charge > 0.85 ? '#ff8a70' : '#e9a13b');
    } else {
      txt(ctx, 'aim with mouse · hold SPACE / mouse, release to cast out', 640, 616, 13, '#fff3d6', 'center', 800);
    }
  }

  if (g.phase === 'cast') {
    drawLine(ctx, rodTip, g.hook, 8);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(g.hook.x, g.hook.y, 6, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#c94f4f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(g.hook.x, g.hook.y + 8, 6, 0.4, 2.6); ctx.stroke();
    txt(ctx, bait(g).name + ' flying…', g.hook.x + 16, g.hook.y, 12, '#fff3d6', 'left', 800);
  }

  if (g.phase === 'wait' || g.phase === 'bite') {
    const bobY = waterY + 4 + Math.sin(g.t * 2.6) * 4;
    drawLine(ctx, rodTip, { x: g.hook.x, y: bobY }, 30);
    // Ripple rings spreading on the water surface.
    for (let i = 0; i < 3; i++) {
      const rr = 14 + ((g.t * 34 + i * 22) % 62);
      ctx.strokeStyle = 'rgba(235,252,255,' + clamp(0.85 - rr / 90, 0.1, 0.85) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(g.hook.x, waterY + 8, rr, rr * 0.26, 0, 0, 6.29); ctx.stroke();
    }
    ctx.fillStyle = g.phase === 'bite' ? '#ff5757' : '#ffd166';
    ctx.beginPath(); ctx.arc(g.hook.x, bobY, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(g.hook.x, bobY - 3, 4, 0, 6.29); ctx.fill();
    if (g.phase === 'bite' && g.fish) {
      drawFishShape(ctx, g.fish.x, Math.max(g.fish.y, waterY + 44), 120, g.fish.x < g.hook.x ? 1 : -1,
        g.fish.species.hue, g.fish.species.glow, Math.sin(g.t * 14));
      const frac = clamp(g.biteWindow / 1.3, 0, 1);
      ctx.strokeStyle = '#ff5757'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(g.hook.x, bobY, 34, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
      txt(ctx, 'BITE!', g.hook.x, bobY - 62, 34, '#ffffff', 'center', 900);
      txt(ctx, 'SPACE / CLICK — SET THE HOOK!', g.hook.x, bobY + 58, 15, '#ffe9a8', 'center', 900);
    } else {
      txt(ctx, 'hook in the water… watch the ring', g.hook.x, bobY + 44, 13, '#fff3d6', 'center', 800);
    }
  }

  if ((g.phase === 'fight' || g.phase === 'landed') && g.fish) {
    const f = g.fish;
    const len = clamp(90 + f.kg * 4.6, 110, 330);
    const fx = g.phase === 'landed' ? 640 : f.x;
    const fy = g.phase === 'landed' ? 352 : f.y;
    const angle = Math.sin(g.t * 3.2) * 0.16 + (f.surging > 0 ? f.dir * -0.22 : 0);
    // Splash crown where the fish breaks the surface.
    if (fy < waterY + 130) {
      ctx.strokeStyle = 'rgba(240,253,255,0.95)'; ctx.lineWidth = 3.4;
      for (let i = 0; i < 11; i++) {
        const sx = fx - len * 0.42 + i * len * 0.085;
        ctx.beginPath();
        ctx.moveTo(sx, waterY + 8);
        ctx.quadraticCurveTo(sx + Math.sin(g.t * 9 + i) * 10, waterY - 26 - (i % 3) * 13, sx + 8, waterY - 44 - (i % 4) * 11);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(240,253,255,0.9)';
      for (let i = 0; i < 16; i++) {
        const dx = fx - len * 0.42 + ((i * 53) % Math.max(40, len * 0.85));
        const dy = waterY - 12 - ((i * 29 + Math.floor(g.t * 60)) % 52);
        ctx.beginPath(); ctx.ellipse(dx, dy, 2.2, 4.6, 0, 0, 6.29); ctx.fill();
      }
    }
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle);
    ctx.translate(-fx, -fy);
    drawFishShape(ctx, fx, fy, len, f.dir || 1, f.species.hue, f.species.glow, Math.sin(g.t * 11));
    ctx.restore();
    // Spray shaking off the fish as it thrashes.
    ctx.fillStyle = 'rgba(220,246,255,0.9)';
    for (let i = 0; i < 26; i++) {
      const dx = fx - len * 0.45 + ((i * 67) % Math.max(40, len * 0.9));
      const dy = fy - 10 + ((i * 41 + g.t * 240) % 110);
      ctx.beginPath(); ctx.ellipse(dx, dy, 2, 5, 0, 0, 6.29); ctx.fill();
    }
    const mouth = { x: fx + (f.dir || 1) * len * 0.5, y: fy };
    drawLine(ctx, rodTip, mouth, g.phase === 'fight' ? 4 : 30,
      g.tension > 88 ? 'rgba(255,140,120,0.98)' : 'rgba(245,252,255,0.95)');
    // Species plate above the fish: name, weight, decision.
    if (g.phase === 'fight') {
      const label = f.species.name + ' · ' + f.kg.toFixed(1) + ' kg · ~' + f.price + ' sh';
      ctx.font = '800 15px Georgia, serif';
      const tw = ctx.measureText(label).width + 34;
      ctx.fillStyle = 'rgba(6,26,38,0.86)';
      roundRect(ctx, 640 - tw / 2, 192, tw, 32, 9); ctx.fill();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.6; ctx.stroke();
      txt(ctx, label, 640, 209, 15, '#fff3d6', 'center', 900);
    }
  }
}

function panel2(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,32,44,0.88)';
  ctx.strokeStyle = 'rgba(255,205,120,0.85)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 10); ctx.fill(); ctx.stroke();
}
