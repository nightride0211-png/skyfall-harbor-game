// SKYFALL HARBOR — boot, fixed-step loop, canvas scaling, save/resume.
// The sea hangs over the town, and every fish you pull down lowers the sky.

import { newGame, update } from './world.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.width = 1280;
  canvas.height = 720;
  canvas.style.width = Math.floor(1280 * scale) + 'px';
  canvas.style.height = Math.floor(720 * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '0', 10) || undefined;
let game = newGame(seed);
const shot = parseInt(params.get('shot') || '0', 10);
if (shot >= 1 && shot <= 4) stageShot(game, shot);

function saveProgress() {
  if (game.shotMode) return;
  try {
    localStorage.setItem('skyfall-harbor-logbook', JSON.stringify(game.caughtSpecies));
  } catch (e) { /* private mode: the harbor forgets, the game goes on */ }
}
try {
  const saved = JSON.parse(localStorage.getItem('skyfall-harbor-logbook') || '{}');
  if (!game.shotMode && saved && typeof saved === 'object') game.caughtSpecies = saved;
} catch (e) { /* fresh logbook */ }

attachInput(canvas, game, {
  restart() {
    const kinds = game.caughtSpecies;
    Object.assign(game, newGame());
    game.caughtSpecies = kinds;
    status.textContent = 'A new day in Skyfall Harbor. The sea is high again.';
  },
});

let last = performance.now();
let acc = 0;
let statusT = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  const step = 1 / 60;
  while (acc >= step) {
    update(game, step);
    acc -= step;
  }
  drawGame(ctx, game);
  statusT += dt;
  if (statusT > 1.2) {
    statusT = 0;
    status.textContent = game.message;
    saveProgress();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
