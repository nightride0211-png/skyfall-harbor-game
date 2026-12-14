// Keyboard + mouse for TIDEFALL HARBOR. Space/click is the one-button heart:
// hold to charge, release to cast, tap to set the hook, hold to reel.

import { REEFS, BAITS, clamp } from './config.js';
import { startCharge, releaseCast, hookSet, cutLine, sellAll, buyBait, buyRod, endDay } from './world.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';

export function attachInput(canvas, g, hooks) {
  const toGame = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * 1280,
      y: (ev.clientY - rect.top) / rect.height * 720,
    };
  };

  function pressAction() {
    ensureAudio();
    if (g.screen !== 'fish' || g.dayOver) return;
    if (g.phase === 'aim') startCharge(g);
    else if (g.phase === 'bite') hookSet(g);
    else if (g.phase === 'fight') g.reeling = true;
  }
  function releaseAction() {
    if (g.phase === 'aim' && g.charging) releaseCast(g);
    g.reeling = false;
  }

  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(ev);
    g.mouse = p;
    if (g.screen === 'fish' && g.phase === 'aim') {
      g.aimAngle = clamp(Math.atan2(p.x - 581, 352 - p.y), -1.15, 1.15);
    }
  });

  canvas.addEventListener('pointerdown', (ev) => {
    ensureAudio();
    const p = toGame(ev);
    const hit = [...g.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (hit) { handleButton(g, hit.action, hooks); return; }
    pressAction();
  });
  window.addEventListener('pointerup', releaseAction);

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) { if (ev.code === 'Space') ev.preventDefault(); return; }
    ensureAudio();
    switch (ev.code) {
      case 'Space': ev.preventDefault(); pressAction(); break;
      case 'KeyC': cutLine(g, true); break;
      case 'KeyM': toggleScreen(g, 'market'); break;
      case 'KeyL': toggleScreen(g, 'log'); break;
      case 'KeyB': cycleBait(g); break;
      case 'Enter':
        if (g.debtPaid >= 1200 && !g.dayOver && g.screen === 'fish') endDay(g, 'bell');
        else { sellAll(g); }
        break;
      case 'KeyR': if (g.dayOver) hooks.restart(); break;
      case 'KeyQ': g.message = toggleMute() ? 'Sound off.' : 'Sound on.'; break;
      case 'ArrowLeft': case 'KeyA': g.lean = -1; g.aimAngle = clamp(g.aimAngle - 0.08, -1.15, 1.15); break;
      case 'ArrowRight': case 'KeyD': g.lean = 1; g.aimAngle = clamp(g.aimAngle + 0.08, -1.15, 1.15); break;
      default: {
        const n = parseInt(ev.key, 10);
        if (n >= 1 && n <= REEFS.length && g.phase === 'aim') {
          g.reefIdx = n - 1;
          g.message = 'Fishing ' + REEFS[n - 1].name + ' — ' + REEFS[n - 1].note;
          sfx.ui();
        }
      }
    }
  });
  window.addEventListener('keyup', (ev) => {
    if (ev.code === 'Space') releaseAction();
    if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(ev.code)) g.lean = 0;
  });
}

function toggleScreen(g, screen) {
  if (g.dayOver) return;
  g.screen = g.screen === screen ? 'fish' : screen;
  sfx.ui();
}

function cycleBait(g) {
  for (let step = 1; step <= BAITS.length; step++) {
    const idx = (g.baitIdx + step) % BAITS.length;
    if ((g.baitStock[BAITS[idx].id] || 0) > 0) {
      g.baitIdx = idx;
      g.message = 'Bait: ' + BAITS[idx].name + ' — ' + BAITS[idx].note;
      sfx.ui();
      return;
    }
  }
  g.message = 'Out of bait — press M for Mama Suri\u2019s stall.';
}

export function handleButton(g, action, hooks) {
  ensureAudio();
  if (!action) return;
  if (action.type === 'reef' && g.phase === 'aim' && !g.dayOver) {
    g.reefIdx = action.idx;
    g.screen = 'fish';
    g.message = 'Fishing ' + REEFS[action.idx].name + ' — ' + REEFS[action.idx].note;
    sfx.ui();
  } else if (action.type === 'screen') {
    if (!g.dayOver) { g.screen = action.screen; sfx.ui(); }
  } else if (action.type === 'sell') sellAll(g);
  else if (action.type === 'bait') buyBait(g, action.idx);
  else if (action.type === 'rod') buyRod(g, action.idx);
  else if (action.type === 'restart') hooks.restart();
}
