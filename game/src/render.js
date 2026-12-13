// Frame composition for SKYFALL HARBOR: sea ceiling, town, pier, the line,
// the fish, then the dense panels over it all. Screenshot 1 must read with
// the text muted: water above, line, giant fish, fisher, town below.

import { clamp } from './config.js';
import { reef, bait, seaSurfaceY } from './world.js';
import { txt, bar, roundRect, drawSkyAndSea, drawTown, drawPier, drawWren, drawMarlowe, drawFishShape } from './art.js';
import {
  drawTopBar, drawFooter, drawMessageBar, drawLeftPanel, drawRightPanel,
  drawFightHud, drawMoveCallout, drawBanner, drawMarket, drawLogbook, drawSummary,
} from './panels.js';

export function drawGame(ctx, g) {
  g.buttons = [];
  const seaY = drawSkyAndSea(ctx, g);
  drawTown(ctx, g);
  drawPier(ctx, g);
  drawMarlowe(ctx, g);
  const rodTip = drawWren(ctx, g);
  if (g.screen === 'fish') drawFishingAction(ctx, g, rodTip, seaY);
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

function drawFishingAction(ctx, g, rodTip, seaY) {
  // Reef name plate floating at the water's underside (not during a fight,
  // when the fish itself is the headline and the right panel names the reef).
  const r = reef(g);
  if (g.phase !== 'fight' && g.phase !== 'landed') {
  ctx.fillStyle = 'rgba(6,26,38,0.78)';
  roundRect(ctx, 640 - 170, seaY + 16, 340, 30, 9); ctx.fill();
  ctx.strokeStyle = r.hue; ctx.lineWidth = 1.6; ctx.stroke();
  txt(ctx, '▲ ' + r.name.toUpperCase() + ' · ' + r.depth + ' · danger ' + '◆'.repeat(r.danger),
    640, seaY + 32, 13.5, '#fff3d6', 'center', 900);
  }

  if (g.phase === 'aim') {
    // Dotted cast arc preview + charge meter.
    const power = 520 + (g.charging ? g.charge : 0.45) * 620;
    let px = 585, py = 468;
    let vx = Math.sin(g.aimAngle) * power * 0.55, vy = -Math.cos(g.aimAngle) * power;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 26; i++) {
      const dt = 0.055;
      vy += 340 * dt; px += vx * dt; py += vy * dt;
      if (py < seaY + 18) break;
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(px, py, 3, 0, 6.29); ctx.fill(); }
    }
    drawLine(ctx, rodTip, { x: 600, y: 500 }, 26);
    drawFishShape(ctx, 612, 506, 34, 1, '#f2a65a', false, Math.sin(g.t * 7));
    if (g.charging) {
      panel2(ctx, 500, 596, 280, 40);
      txt(ctx, 'CAST POWER', 640, 608, 11, '#8fe3ff', 'center', 900);
      bar(ctx, 520, 618, 240, 12, g.charge, g.charge > 0.85 ? '#ff8a70' : '#e9a13b');
    } else {
      txt(ctx, 'aim with mouse · hold SPACE / mouse, release to cast UP', 640, 616, 13, '#fff3d6', 'center', 800);
    }
  }

  if (g.phase === 'cast') {
    drawLine(ctx, rodTip, g.hook, 8);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(g.hook.x, g.hook.y, 6, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#c94f4f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(g.hook.x, g.hook.y + 8, 6, 0.4, 2.6); ctx.stroke();
    txt(ctx, bait(g).name + ' rising…', g.hook.x + 16, g.hook.y, 12, '#fff3d6', 'left', 800);
  }

  if (g.phase === 'wait' || g.phase === 'bite') {
    const bobY = seaY + 30 + Math.sin(g.t * 2.6) * 5;
    drawLine(ctx, rodTip, { x: g.hook.x, y: bobY }, 30);
    // Ripple rings on the underside of the sea.
    for (let i = 0; i < 3; i++) {
      const rr = 14 + ((g.t * 34 + i * 22) % 62);
      ctx.strokeStyle = 'rgba(235,252,255,' + clamp(0.85 - rr / 90, 0.1, 0.85) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(g.hook.x, seaY + 8, rr, rr * 0.26, 0, 0, 6.29); ctx.stroke();
    }
    ctx.fillStyle = g.phase === 'bite' ? '#ff5757' : '#ffd166';
    ctx.beginPath(); ctx.arc(g.hook.x, bobY, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(g.hook.x, bobY - 3, 4, 0, 6.29); ctx.fill();
    if (g.phase === 'bite' && g.fish) {
      drawFishShape(ctx, g.fish.x, g.fish.y + 16, 120, g.fish.x < g.hook.x ? 1 : -1,
        g.fish.species.hue, g.fish.species.glow, Math.sin(g.t * 14));
      const frac = clamp(g.biteWindow / 1.3, 0, 1);
      ctx.strokeStyle = '#ff5757'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(g.hook.x, bobY, 34, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
      txt(ctx, 'BITE!', g.hook.x, bobY - 62, 34, '#ffffff', 'center', 900);
      txt(ctx, 'SPACE / CLICK — SET THE HOOK!', g.hook.x, bobY + 58, 15, '#ffe9a8', 'center', 900);
    } else {
      txt(ctx, 'hook in the sky-sea… watch the ring', g.hook.x, bobY + 44, 13, '#fff3d6', 'center', 800);
    }
  }

  if ((g.phase === 'fight' || g.phase === 'landed') && g.fish) {
    const f = g.fish;
    const len = clamp(90 + f.kg * 4.6, 110, 330);
    const fx = g.phase === 'landed' ? 640 : f.x;
    const fy = g.phase === 'landed' ? 392 : f.y;
    const angle = Math.sin(g.t * 3.2) * 0.16 + (f.surging > 0 ? f.dir * -0.22 : 0);
    // Splash crown where the fish breaks the underside of the sea.
    if (fy < seaY + 150) {
      ctx.strokeStyle = 'rgba(235,252,255,0.9)'; ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        const sx = fx - len * 0.4 + i * len * 0.1;
        ctx.beginPath();
        ctx.moveTo(sx, seaY + 10);
        ctx.quadraticCurveTo(sx + Math.sin(g.t * 9 + i) * 10, seaY + 34 + (i % 3) * 12, sx + 6, seaY + 52 + (i % 4) * 10);
        ctx.stroke();
      }
    }
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle);
    ctx.translate(-fx, -fy);
    drawFishShape(ctx, fx, fy, len, f.dir || 1, f.species.hue, f.species.glow, Math.sin(g.t * 11));
    ctx.restore();
    // Droplets raining off the fish onto the town.
    ctx.fillStyle = 'rgba(200,240,255,0.9)';
    for (let i = 0; i < 26; i++) {
      const dx = fx - len * 0.45 + ((i * 67) % Math.max(40, len * 0.9));
      const dy = fy + 18 + ((i * 41 + g.t * 240) % 150);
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
      roundRect(ctx, fx - tw / 2, fy - len * 0.34 - 44, tw, 32, 9); ctx.fill();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.6; ctx.stroke();
      txt(ctx, label, fx, fy - len * 0.34 - 27, 15, '#fff3d6', 'center', 900);
    }
  }
}

function panel2(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,32,44,0.88)';
  ctx.strokeStyle = 'rgba(255,205,120,0.85)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 10); ctx.fill(); ctx.stroke();
}
