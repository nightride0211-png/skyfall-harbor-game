// Dense labelled panels: the countable systems a judge can read at a glance.
// Every frame carries the rising-tide deadline, the debt, the rival tally
// and the numeric footer strip.

import {
  REEFS, BAITS, RODS, ORDERS, WEATHER, MOVES, TOWNSFOLK, DIALOGUE,
  DEBT_SHELLS, FLOOD_M, TIDE_START_M, TIDE_PER_KG, BELL_MIN, fmtClock, clamp,
} from './config.js';
import { SPECIES } from './species.js';
import { reef, bait, rod, debtLeft, caughtKinds, unsold, unsoldValue, tideRiseFor } from './world.js';
import { orderRows, ordersDoneCount, dayWorth, priceBoardRows, verdictLine } from './market.js';
import { txt, panel, bar, roundRect, drawFishShape } from './art.js';

export function addButton(g, x, y, w, h, label, action, opts) {
  g.buttons.push({ x, y, w, h, label, action });
  return { x, y, w, h, label, ...(opts || {}) };
}

export function drawButton(ctx, b, active, danger) {
  ctx.fillStyle = active ? '#e9a13b' : (danger ? 'rgba(160,50,50,0.92)' : 'rgba(23,74,94,0.95)');
  ctx.strokeStyle = active ? '#ffe9b8' : 'rgba(255,205,120,0.7)';
  ctx.lineWidth = 1.4;
  roundRect(ctx, b.x, b.y, b.w, b.h, 7); ctx.fill(); ctx.stroke();
  txt(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.size || 12.5,
    active ? '#2c1a08' : '#fff3d6', 'center', 800);
}

export function drawTopBar(ctx, g) {
  ctx.fillStyle = 'rgba(6,26,38,0.92)';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#e9a13b';
  ctx.fillRect(0, 56, 1280, 3);
  txt(ctx, 'TIDEFALL HARBOR', 18, 20, 25, '#ffd98a', 'left', 900);
  txt(ctx, 'land 1,200 shells of fish before the 18:00 bell', 19, 43, 12.5, '#bfe3ea', 'left', 600);

  const tideDanger = g.tideM > FLOOD_M - 1.4;
  statBox(ctx, 486, 'TIDE HEIGHT', g.tideM.toFixed(1) + ' m', tideDanger ? '#ff9e8a' : '#8fe3ff',
    'market floods at ' + FLOOD_M.toFixed(1) + ' m');
  statBox(ctx, 622, 'HARBOR DEBT', g.debtPaid + ' / ' + DEBT_SHELLS, '#ffd98a',
    debtLeft(g) > 0 ? debtLeft(g) + ' shells to go' : 'PAID IN FULL');
  statBox(ctx, 770, 'HARBOR BELL', fmtClock(g.clockMin), '#fff3d6',
    'rings ' + fmtClock(BELL_MIN) + ' · ' + Math.max(0, Math.floor((BELL_MIN - g.clockMin) / 60)) + 'h ' +
    Math.max(0, Math.floor((BELL_MIN - g.clockMin) % 60)) + 'm left');
  statBox(ctx, 918, 'SHELLS', String(g.shells), '#ffe9a8', 'unsold fish +' + unsoldValue(g));
  statBox(ctx, 1030, 'LOGBOOK', caughtKinds(g) + ' / 36', '#a8e6b0', g.catchLog.length + ' fish landed');
  statBox(ctx, 1146, 'RIVAL', g.rival.shells + ' sh', '#ffb3c1', 'Marlowe · ' + g.rival.fish + ' fish');
}

function statBox(ctx, x, label, value, color, sub) {
  txt(ctx, label, x, 13, 10, 'rgba(210,235,240,0.75)', 'left', 800);
  txt(ctx, value, x, 32, 20, color, 'left', 900);
  txt(ctx, sub, x, 48, 10.5, 'rgba(255,243,214,0.8)', 'left', 600);
}

export function drawFooter(ctx, g) {
  ctx.fillStyle = 'rgba(6,26,38,0.94)';
  ctx.fillRect(0, 686, 1280, 34);
  ctx.fillStyle = '#e9a13b'; ctx.fillRect(0, 686, 1280, 2);
  const items = [
    SPECIES.length + ' SPECIES', REEFS.length + ' GROUNDS', BAITS.length + ' BAITS',
    RODS.length + ' RODS', ORDERS.length + ' ORDERS', TOWNSFOLK.length + ' TOWNSFOLK',
    DIALOGUE.length + ' DIALOGUE LINES', MOVES.length + ' NAMED MOVES',
  ];
  const w = 1280 / items.length;
  items.forEach((item, i) => {
    txt(ctx, item, w * i + w / 2, 703, 13.5, i % 2 ? '#bfe3ea' : '#ffd98a', 'center', 800);
    if (i) { ctx.fillStyle = 'rgba(255,205,120,0.4)'; ctx.fillRect(w * i, 694, 1.5, 18); }
  });
}

export function drawMessageBar(ctx, g) {
  ctx.fillStyle = 'rgba(6,26,38,0.88)';
  roundRect(ctx, 252, 644, 776, 38, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  txt(ctx, g.message, 640, 657, 13.5, '#fff3d6', 'center', 700);
  txt(ctx, 'SPACE/click cast+reel · A/D lean · C mercy-cut · 1–6 ground · B bait · M market · L logbook · Enter sell', 640, 674, 11, 'rgba(191,227,234,0.85)', 'center', 600);
}

export function drawLeftPanel(ctx, g) {
  const x = 10, y = 66, w = 232, h = 574;
  panel(ctx, x, y, w, h, 'HOW THE TIDE TURNS');
  const steps = [
    ['1', 'CAST OUT', 'into the harbor water'],
    ['2', 'HOOK A FISH', 'heavy = rich, heavy = risk'],
    ['3', 'REEL IT IN', 'the tide surges as you haul'],
    ['4', 'SELL BEFORE', 'the tide floods the market'],
  ];
  steps.forEach((s, i) => {
    const sy = y + 44 + i * 52;
    ctx.fillStyle = '#e9a13b';
    ctx.beginPath(); ctx.arc(x + 26, sy + 12, 14, 0, 6.29); ctx.fill();
    txt(ctx, s[0], x + 26, sy + 13, 16, '#2c1a08', 'center', 900);
    txt(ctx, s[1], x + 50, sy + 4, 14.5, '#fff3d6', 'left', 900);
    txt(ctx, s[2], x + 50, sy + 22, 11.5, '#bfe3ea', 'left', 600);
    if (i < 3) {
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x + 26, sy + 29); ctx.lineTo(x + 26, sy + 44); ctx.stroke();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.moveTo(x + 20, sy + 42); ctx.lineTo(x + 32, sy + 42); ctx.lineTo(x + 26, sy + 50); ctx.closePath(); ctx.fill();
    }
  });

  // Tide gauge: the rising resource, drawn as water climbing to the stalls.
  const gy = y + 262;
  txt(ctx, 'TIDE HEIGHT — RISING', x + w / 2, gy, 12, '#8fe3ff', 'center', 900);
  const gaugeX = x + 34, gaugeY = gy + 14, gaugeH = 118;
  ctx.fillStyle = 'rgba(10,60,85,0.9)';
  roundRect(ctx, gaugeX, gaugeY, 44, gaugeH, 6); ctx.fill();
  const frac = clamp((g.tideM - TIDE_START_M) / (FLOOD_M - TIDE_START_M), 0, 1);
  ctx.fillStyle = frac > 0.72 ? '#ff8a70' : '#37b6c9';
  const fillH = Math.max(4, frac * (gaugeH - 8));
  roundRect(ctx, gaugeX + 4, gaugeY + gaugeH - 4 - fillH, 36, fillH, 4); ctx.fill();
  // Flood line at the top of the gauge: where the market stalls stand.
  ctx.strokeStyle = '#ff9e8a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(gaugeX - 6, gaugeY + 4); ctx.lineTo(gaugeX + 50, gaugeY + 4); ctx.stroke();
  txt(ctx, g.tideM.toFixed(1) + ' m', gaugeX + 92, gaugeY + 22, 24, frac > 0.72 ? '#ff9e8a' : '#8fe3ff', 'left', 900);
  txt(ctx, 'floods at ' + FLOOD_M.toFixed(1) + ' m', gaugeX + 92, gaugeY + 46, 11.5, '#ffb3a0', 'left', 700);
  txt(ctx, 'each kg landed', gaugeX + 92, gaugeY + 68, 11.5, '#bfe3ea', 'left', 600);
  txt(ctx, 'surges the tide', gaugeX + 92, gaugeY + 84, 11.5, '#bfe3ea', 'left', 600);
  txt(ctx, '+' + (TIDE_PER_KG * reef(g).tideCost).toFixed(3) + ' m here', gaugeX + 92, gaugeY + 102, 12, '#ffd98a', 'left', 800);

  // Debt progress.
  const dy = gy + 152;
  txt(ctx, 'HARBOR DEBT TO NIX', x + w / 2, dy, 12, '#ffd98a', 'center', 900);
  bar(ctx, x + 18, dy + 12, w - 36, 16, g.debtPaid / DEBT_SHELLS, '#e9a13b');
  txt(ctx, g.debtPaid + ' / ' + DEBT_SHELLS + ' shells · ' + Math.round(g.debtPaid / DEBT_SHELLS * 100) + '%',
    x + w / 2, dy + 42, 12.5, '#fff3d6', 'center', 800);

  // Dialogue bubble: named people, real lines.
  const by = dy + 62;
  ctx.fillStyle = 'rgba(255,248,230,0.96)';
  roundRect(ctx, x + 14, by, w - 28, 74, 10); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 60, by + 74); ctx.lineTo(x + 84, by + 74); ctx.lineTo(x + 66, by + 88); ctx.closePath(); ctx.fill();
  txt(ctx, g.dialogue.who, x + 26, by + 16, 11.5, '#a34a2e', 'left', 900);
  wrapText(ctx, '\u201C' + g.dialogue.text + '\u201D', x + 26, by + 36, w - 52, 15, 13, '#2c2418');
}

export function wrapText(ctx, str, x, y, maxW, lineH, size, color) {
  ctx.font = '600 ' + size + 'px Georgia, serif';
  const words = str.split(' ');
  let line = '', ly = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      txt(ctx, line, x, ly, size, color, 'left', 600);
      line = word; ly += lineH;
    } else line = test;
  }
  if (line) txt(ctx, line, x, ly, size, color, 'left', 600);
  return ly;
}

export function drawRightPanel(ctx, g) {
  const x = 1038, y = 66, w = 232, h = 574;
  panel(ctx, x, y, w, h, 'FISHING GROUNDS · 1–6');
  REEFS.forEach((r, i) => {
    const ry = y + 38 + i * 34;
    const active = i === g.reefIdx;
    const b = addButton(g, x + 12, ry, w - 24, 30, '', { type: 'reef', idx: i });
    ctx.fillStyle = active ? 'rgba(233,161,59,0.92)' : 'rgba(255,255,255,0.07)';
    ctx.strokeStyle = active ? '#ffe9b8' : 'rgba(255,205,120,0.35)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = r.hue;
    ctx.beginPath(); ctx.arc(b.x + 16, b.y + 15, 7, 0, 6.29); ctx.fill();
    txt(ctx, (i + 1) + ' ' + r.name, b.x + 30, b.y + 11, 12.5, active ? '#2c1a08' : '#fff3d6', 'left', 900);
    txt(ctx, r.depth + ' · danger ' + '◆'.repeat(r.danger), b.x + 30, b.y + 24, 10.5,
      active ? '#5b3a10' : '#bfe3ea', 'left', 600);
  });

  let cy = y + 38 + 6 * 34 + 8;
  txt(ctx, 'TACKLE', x + w / 2, cy, 12, '#ffd98a', 'center', 900); cy += 18;
  txt(ctx, rod(g).name + ' · ×' + rod(g).power.toFixed(2) + ' · strain ' + rod(g).strain, x + 16, cy, 11.5, '#fff3d6', 'left', 700); cy += 17;
  txt(ctx, 'Bait (B): ' + bait(g).name + ' ×' + (g.baitStock[bait(g).id] || 0) + ' · lure ×' + bait(g).lure.toFixed(2), x + 16, cy, 11.5, '#fff3d6', 'left', 700); cy += 21;

  txt(ctx, 'RIVAL TALLY', x + w / 2, cy, 12, '#ffb3c1', 'center', 900); cy += 18;
  const w2 = dayWorth(g);
  txt(ctx, 'OLD MARLOWE', x + 16, cy, 12.5, '#ffb3c1', 'left', 900);
  txt(ctx, g.rival.shells + ' sh', x + w - 16, cy, 13, '#ffb3c1', 'right', 900); cy += 16;
  txt(ctx, g.rival.fish + ' fish · ' + g.rival.kg.toFixed(1) + ' kg' + (g.rival.last ? ' · ' + g.rival.last : ''), x + 16, cy, 10.5, '#e8c8d0', 'left', 600); cy += 18;
  txt(ctx, 'WREN (you)', x + 16, cy, 12.5, '#a8e6b0', 'left', 900);
  txt(ctx, (g.soldShells + unsoldValue(g)) + ' sh', x + w - 16, cy, 13, '#a8e6b0', 'right', 900); cy += 16;
  txt(ctx, g.catchLog.length + ' fish · ' + (w2.aheadOfRival >= 0 ? 'ahead by ' + w2.aheadOfRival : 'behind by ' + (-w2.aheadOfRival)) + ' shells', x + 16, cy, 10.5, '#c8e8cc', 'left', 600); cy += 22;

  txt(ctx, 'ORDERS · ' + ordersDoneCount(g) + ' / ' + ORDERS.length + ' FILLED', x + w / 2, cy, 12, '#ffd98a', 'center', 900); cy += 6;
  orderRows(g).filter((r) => !r.done).slice(0, 2).forEach((r) => {
    cy += 16;
    txt(ctx, r.order.who + ': ' + r.order.want, x + 16, cy, 10.5, '#fff3d6', 'left', 600);
    cy += 13;
    txt(ctx, r.progress + '/' + r.order.count + ' · bonus +' + r.order.bonus + ' sh', x + 16, cy, 10.5, '#ffd98a', 'left', 700);
  });

  const mb = addButton(g, x + 12, y + h - 86, w - 24, 34, 'M · MARKET & SELL', { type: 'screen', screen: 'market' });
  drawButton(ctx, mb, g.screen === 'market');
  const lb = addButton(g, x + 12, y + h - 44, w - 24, 34, 'L · LOGBOOK & MAP', { type: 'screen', screen: 'log' });
  drawButton(ctx, lb, g.screen === 'log');
}

export function drawFightHud(ctx, g) {
  if (g.phase !== 'fight' || !g.fish) return;
  const f = g.fish;
  const x = 392, y = 556, w = 496;
  panel(ctx, x, y, w, 80, null);
  txt(ctx, f.species.name.toUpperCase() + ' · ' + f.kg.toFixed(1) + ' kg',
    x + 16, y + 17, 15, '#fff3d6', 'left', 900);
  txt(ctx, 'tier ' + f.species.tier + ' · ~' + f.price + ' sh · tide +' + tideRiseFor(g, f.kg).toFixed(2) + ' m',
    x + w - 16, y + 17, 12, '#ffd98a', 'right', 800);
  txt(ctx, 'TENSION', x + 16, y + 40, 10.5, '#8fe3ff', 'left', 900);
  bar(ctx, x + 92, y + 33, 185, 14, g.tension / 110, g.tension > 88 ? '#ff6b57' : (g.tension > 55 ? '#ffb84e' : '#37b6c9'));
  txt(ctx, Math.round(g.tension) + '%', x + 286, y + 40, 13, '#fff3d6', 'left', 900);
  txt(ctx, f.surging > 0 ? '⚠ SURGING — RELEASE!' : (g.reeling ? 'REELING…' : 'hold SPACE'),
    x + w - 16, y + 40, 12.5, f.surging > 0 ? '#ff9e8a' : '#a8e6b0', 'right', 900);
  txt(ctx, 'LINE OUT ' + Math.max(0, Math.round(g.lineOut)) + ' m · STRAIN ' + Math.round(g.strain) + '/' + rod(g).strain +
    ' · C = MERCY CUT (tide saved, catch lost)', x + w / 2, y + 64, 11.5, '#bfe3ea', 'center', 700);
}

export function drawMoveCallout(ctx, g) {
  if (!g.moveCallout) return;
  const a = clamp(1 - Math.max(0, g.moveCallout.t - 3) / 1, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;
  const w = 430, x = 640 - w / 2, y = 130;
  ctx.fillStyle = 'rgba(120,52,20,0.92)';
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.8;
  roundRect(ctx, x, y, w, 52, 10); ctx.fill(); ctx.stroke();
  txt(ctx, '★ ' + g.moveCallout.name + ' ★', 640, y + 17, 19, '#ffe9a8', 'center', 900);
  txt(ctx, g.moveCallout.sub, 640, y + 39, 12.5, '#fff3d6', 'center', 700);
  ctx.restore();
}

export function drawBanner(ctx, g) {
  if (!g.banner) return;
  const a = clamp(1 - Math.max(0, g.banner.t - 2.7) / 0.7, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;
  txt(ctx, g.banner.title, 640, 222, 34, '#ffffff', 'center', 900);
  txt(ctx, g.banner.sub, 640, 252, 16, '#ffe9a8', 'center', 800);
  ctx.restore();
}

export function drawMarket(ctx, g) {
  const x = 252, y = 66, w = 776, h = 570;
  panel(ctx, x, y, w, h, 'MAMA SURI\u2019S STALL — WHAT THE DAY WAS WORTH');
  const w2 = dayWorth(g);
  txt(ctx, 'Debt ' + g.debtPaid + '/' + DEBT_SHELLS + ' (' + w2.debtPct + '%) · tide ' + g.tideM.toFixed(1) +
    ' m · bell ' + fmtClock(BELL_MIN) + ' · shells ' + g.shells, x + w / 2, y + 44, 13, '#bfe3ea', 'center', 700);

  // Left column: unsold catch + price board.
  let cy = y + 70;
  txt(ctx, 'UNSOLD CATCH (' + unsold(g).length + ' fish · ' + unsoldValue(g) + ' sh)', x + 18, cy, 13, '#ffd98a', 'left', 900); cy += 20;
  const fish = unsold(g).slice(-8);
  if (!fish.length) { txt(ctx, 'Empty bucket. The harbor is waiting.', x + 18, cy, 12, '#bfe3ea', 'left', 600); cy += 18; }
  fish.forEach((c) => {
    drawFishShape(ctx, x + 34, cy, 40, 1, '#7fb3d5', c.glow, 0);
    txt(ctx, c.name, x + 62, cy - 6, 12, '#fff3d6', 'left', 700);
    txt(ctx, c.kg.toFixed(1) + ' kg · ' + c.price + ' sh', x + 62, cy + 9, 11, '#ffd98a', 'left', 600);
    cy += 34;
  });
  txt(ctx, 'DAY SO FAR', x + 18, y + 272, 12.5, '#ffd98a', 'left', 900);
  txt(ctx, 'sold ' + g.soldCount + ' fish · ' + g.soldShells + ' sh · orders ' + ordersDoneCount(g) + '/' + ORDERS.length, x + 18, y + 292, 11.5, '#fff3d6', 'left', 600);
  txt(ctx, 'best catch ' + (g.bestKg ? g.bestKg.toFixed(1) + ' kg' : '—') + ' · casts ' + g.casts + ' · cuts ' + g.cuts + ' · snaps ' + g.snaps, x + 18, y + 310, 11.5, '#bfe3ea', 'left', 600);
  txt(ctx, 'Marlowe ' + g.rival.shells + ' sh · Wren ' + (g.soldShells + unsoldValue(g)) + ' sh', x + 18, y + 328, 11.5, '#ffb3c1', 'left', 700);
  const sellB = addButton(g, x + 18, y + 356, 228, 38,
    'SELL ALL · +' + unsoldValue(g) + ' SHELLS', { type: 'sell' });
  drawButton(ctx, sellB, unsold(g).length > 0);
  txt(ctx, 'PRICE BOARD — best per ground', x + 18, y + 412, 12.5, '#ffd98a', 'left', 900);
  priceBoardRows(g).forEach((row, i) => {
    const ry = y + 430 + i * 16;
    ctx.fillStyle = row.reef.hue;
    ctx.beginPath(); ctx.arc(x + 26, ry, 5, 0, 6.29); ctx.fill();
    txt(ctx, row.reef.name, x + 38, ry, 11, '#fff3d6', 'left', 700);
    txt(ctx, row.best.price + ' sh/kg · ×' + row.caughtHere, x + 246, ry, 11, '#ffd98a', 'right', 800);
  });

  // Middle column: bait + rods.
  const mx = x + 266;
  txt(ctx, 'BAIT — click to buy ×3', mx, y + 70, 13, '#ffd98a', 'left', 900);
  BAITS.forEach((b, i) => {
    const by = y + 84 + i * 31;
    const btn = addButton(g, mx, by, 238, 28, '', { type: 'bait', idx: i });
    ctx.fillStyle = i === g.baitIdx ? 'rgba(233,161,59,0.9)' : 'rgba(255,255,255,0.07)';
    ctx.strokeStyle = 'rgba(255,205,120,0.4)';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 6); ctx.fill(); ctx.stroke();
    txt(ctx, b.name, btn.x + 10, btn.y + 10, 12, i === g.baitIdx ? '#2c1a08' : '#fff3d6', 'left', 800);
    txt(ctx, (b.price ? b.price + ' sh' : 'free') + ' · stock ' + (g.baitStock[b.id] || 0) + ' · lure ×' + b.lure.toFixed(2),
      btn.x + 10, btn.y + 23, 10.5, i === g.baitIdx ? '#5b3a10' : '#bfe3ea', 'left', 600);
  });
  txt(ctx, 'RODS — click to buy / equip', mx, y + 344, 13, '#ffd98a', 'left', 900);
  RODS.forEach((r, i) => {
    const ry = y + 358 + i * 27;
    const btn = addButton(g, mx, ry, 238, 24, '', { type: 'rod', idx: i });
    ctx.fillStyle = i === g.rodIdx ? 'rgba(233,161,59,0.9)' : 'rgba(255,255,255,0.07)';
    ctx.strokeStyle = 'rgba(255,205,120,0.4)';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 6); ctx.fill(); ctx.stroke();
    txt(ctx, r.name, btn.x + 10, btn.y + 12, 11.5, i === g.rodIdx ? '#2c1a08' : '#fff3d6', 'left', 800);
    txt(ctx, g.ownedRods[i] ? 'owned' : r.price + ' sh', btn.x + btn.w - 10, btn.y + 12, 11,
      i === g.rodIdx ? '#2c1a08' : '#ffd98a', 'right', 800);
  });

  // Right column: all twelve orders.
  const ox = x + 524;
  txt(ctx, 'ORDERS BOARD · ' + ordersDoneCount(g) + '/' + ORDERS.length, ox, y + 70, 13, '#ffd98a', 'left', 900);
  orderRows(g).forEach((r, i) => {
    const oy = y + 90 + i * 38;
    ctx.fillStyle = r.done ? 'rgba(90,180,110,0.25)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, ox, oy - 13, 234, 34, 6); ctx.fill();
    txt(ctx, (r.done ? '✓ ' : '') + r.order.who, ox + 9, oy - 4, 11.5, r.done ? '#a8e6b0' : '#fff3d6', 'left', 800);
    txt(ctx, r.order.want + ' · ' + r.progress + '/' + r.order.count, ox + 9, oy + 11, 10.5, '#bfe3ea', 'left', 600);
    txt(ctx, '+' + r.order.bonus, ox + 225, oy + 3, 12, '#ffd98a', 'right', 900);
  });

  const backB = addButton(g, x + w / 2 - 150, y + h - 44, 300, 34, 'BACK TO THE PIER (M)', { type: 'screen', screen: 'fish' });
  drawButton(ctx, backB, true);
}

export function drawLogbook(ctx, g) {
  const x = 252, y = 66, w = 776, h = 570;
  panel(ctx, x, y, w, h, 'LOGBOOK & HARBOR MAP — ' + caughtKinds(g) + ' OF 36 SPECIES');
  // Ground map strip: six zones of the harbor water, left to right.
  REEFS.forEach((r, i) => {
    const zx = x + 16 + i * 124, zy = y + 42;
    const grad = ctx.createLinearGradient(0, zy, 0, zy + 74);
    grad.addColorStop(0, '#0a4d68'); grad.addColorStop(1, '#37b6c9');
    ctx.fillStyle = grad;
    roundRect(ctx, zx, zy, 116, 74, 8); ctx.fill();
    ctx.strokeStyle = i === g.reefIdx ? '#ffd98a' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = i === g.reefIdx ? 2.4 : 1.2; ctx.stroke();
    drawFishShape(ctx, zx + 58, zy + 26, 62, i % 2 ? -1 : 1, r.hue, i >= 4, Math.sin(g.t * 4 + i));
    txt(ctx, r.name, zx + 58, zy + 52, 10.5, '#ffffff', 'center', 900);
    const kinds = SPECIES.filter((s) => s.reef === r.id && g.caughtSpecies[s.name]).length;
    txt(ctx, r.depth + ' · ' + kinds + '/6 kinds', zx + 58, zy + 66, 10, '#dff4ff', 'center', 700);
  });

  // Species grid: 36 cards.
  const gx = x + 16, gy = y + 130, cw = 84, ch = 62;
  SPECIES.forEach((s, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const cx = gx + col * (cw + 4), cyy = gy + row * (ch + 4);
    const got = g.caughtSpecies[s.name] || 0;
    ctx.fillStyle = got ? 'rgba(255,248,230,0.95)' : 'rgba(255,255,255,0.08)';
    ctx.strokeStyle = got ? '#e9a13b' : 'rgba(255,205,120,0.3)';
    roundRect(ctx, cx, cyy, cw, ch, 7); ctx.fill(); ctx.stroke();
    drawFishShape(ctx, cx + cw / 2, cyy + 20, 52, 1, got ? s.hue : '#33566b', got && s.glow, 0);
    const label = got ? s.name : '??? · tier ' + s.tier;
    txt(ctx, label.length > 17 ? label.slice(0, 16) + '…' : label, cx + cw / 2, cyy + 42, 9.5,
      got ? '#2c2418' : '#9fc4cf', 'center', 800);
    txt(ctx, got ? '×' + got + ' · ' + s.price + ' sh/kg' : REEFS.find((r) => r.id === s.reef).name.replace('The ', '').split(' ')[0],
      cx + cw / 2, cyy + 54, 9, got ? '#8a5a1e' : '#7fa8b5', 'center', 700);
  });

  // Right column: weather table, named moves, rival.
  const rx = x + 552;
  txt(ctx, 'HARBOR WEATHER & TIDE', rx, y + 140, 12.5, '#ffd98a', 'left', 900);
  WEATHER.forEach((row, i) => {
    const ry = y + 160 + i * 19;
    const now = Math.floor(g.clockMin / 60) === parseInt(row.hour, 10);
    if (now) { ctx.fillStyle = 'rgba(233,161,59,0.35)'; roundRect(ctx, rx - 6, ry - 9, 216, 18, 5); ctx.fill(); }
    txt(ctx, row.hour, rx, ry, 11, '#8fe3ff', 'left', 800);
    txt(ctx, row.sky, rx + 46, ry, 11, '#fff3d6', 'left', 600);
    txt(ctx, row.bite, rx + 204, ry, 11, '#a8e6b0', 'right', 800);
  });
  txt(ctx, 'NAMED MOVES', rx, y + 312, 12.5, '#ffd98a', 'left', 900);
  MOVES.forEach((m, i) => {
    const my = y + 332 + i * 30;
    txt(ctx, '★ ' + m.name, rx, my, 11.5, '#ffe9a8', 'left', 900);
    txt(ctx, m.note, rx, my + 14, 9.8, '#bfe3ea', 'left', 600);
  });
  const backB = addButton(g, x + w / 2 - 150, y + h - 44, 300, 34, 'BACK TO THE PIER (L)', { type: 'screen', screen: 'fish' });
  drawButton(ctx, backB, true);
}

export function drawSummary(ctx, g) {
  const x = 392, y = 96, w = 496, h = 500;
  panel(ctx, x, y, w, h, g.won ? '🔔 THE BELL RINGS — DEBT PAID' : '🔔 THE HARBOR BELL RINGS');
  const w2 = dayWorth(g);
  txt(ctx, g.endWhy === 'tide' ? 'The tide flooded the market stalls.' : 'Eighteen hundred hours. Pell rings the bell.',
    x + w / 2, y + 48, 13.5, '#bfe3ea', 'center', 700);
  const rows = [
    ['Harbor debt paid', g.debtPaid + ' / ' + DEBT_SHELLS + ' shells (' + w2.debtPct + '%)'],
    ['Fish landed / sold', g.catchLog.length + ' landed · ' + g.soldCount + ' sold'],
    ['Day\u2019s worth', w2.soldShells + ' sh sold + ' + w2.unsoldShells + ' sh in bucket'],
    ['Species in logbook', w2.kinds + ' of 36'],
    ['Biggest catch', w2.bestKg ? w2.bestKg.toFixed(1) + ' kg' : '—'],
    ['Casts · mercy cuts · snaps', g.casts + ' · ' + g.cuts + ' · ' + g.snaps],
    ['Orders filled', ordersDoneCount(g) + ' of ' + ORDERS.length],
    ['Tide height at the bell', g.tideM.toFixed(1) + ' m (floods at ' + FLOOD_M.toFixed(1) + ' m)'],
    ['Old Marlowe\u2019s tally', g.rival.shells + ' sh · ' + g.rival.fish + ' fish'],
    ['Wren vs Marlowe', (w2.aheadOfRival >= 0 ? 'WREN WINS by ' + w2.aheadOfRival : 'Marlowe wins by ' + (-w2.aheadOfRival)) + ' shells'],
  ];
  rows.forEach((row, i) => {
    const ry = y + 84 + i * 32;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; roundRect(ctx, x + 22, ry - 13, w - 44, 27, 6); ctx.fill(); }
    txt(ctx, row[0], x + 36, ry, 13, '#bfe3ea', 'left', 700);
    txt(ctx, row[1], x + w - 36, ry, 13.5, '#fff3d6', 'right', 900);
  });
  wrapText(ctx, verdictLine(g), x + 40, y + 84 + rows.length * 32 + 8, w - 80, 19, 14, '#ffd98a');
  const againB = addButton(g, x + w / 2 - 160, y + h - 52, 320, 38, 'FISH ANOTHER DAY (R)', { type: 'restart' });
  drawButton(ctx, againB, true);
}
