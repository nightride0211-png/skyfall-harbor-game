// Game state and rules for TIDEFALL HARBOR.
// Phases: aim → cast → wait → bite → fight → landed, with market / log /
// summary screens beside the pier. The tide climbs all day; the bell ends it.

import {
  REEFS, BAITS, RODS, ORDERS, DIALOGUE, DEBT_SHELLS, TIDE_START_M, FLOOD_M,
  TIDE_PER_KG, DAY_START_MIN, BELL_MIN, clamp,
} from './config.js';
import { SPECIES, pickSpecies, rollWeightKg, priceFor } from './species.js';
import { sfx } from './audio.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 123456789;
  return function rand() {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function newGame(seed) {
  const rand = makeRng(seed || (Date.now() % 2147483647));
  const g = {
    rand,
    screen: 'fish',           // fish | market | log | summary
    phase: 'aim',             // aim | cast | wait | bite | fight | landed | over
    t: 0,
    clockMin: DAY_START_MIN,
    tideM: TIDE_START_M,
    shells: 40,
    debtPaid: 0,
    reefIdx: 1,
    baitIdx: 0,
    baitStock: { crumb: 99, moth: 3, shrimp: 0, squid: 0, pearl: 0, bell: 0, star: 0, heart: 0 },
    rodIdx: 0,
    ownedRods: [true, false, false, false, false, false],
    aimAngle: 0.35,           // radians from vertical, mouse-steered
    charge: 0, charging: false,
    hook: { x: 700, y: 420, vx: 0, vy: 0 },
    bobberT: 0,
    waitT: 0, biteIn: 0, biteWindow: 0,
    fish: null,               // {species, kg, price, x, y, dir, fight...}
    tension: 0, strain: 0, lineOut: 0, lean: 0,
    reeling: false,
    catchLog: [],             // every landed fish {name, kg, price, reef, sold}
    caughtSpecies: {},        // name -> count, for the 36-species logbook
    soldCount: 0, soldShells: 0, bestKg: 0, casts: 0, cuts: 0, snaps: 0,
    ordersDone: {}, orderProgress: {},
    rival: { name: 'OLD MARLOWE', shells: 0, kg: 0, fish: 0, nextIn: 55 },
    dialogue: DIALOGUE[0], dialogueT: 0,
    banner: null,             // {title, sub, t}
    particles: [],
    ambient: [],
    message: 'Hold SPACE or mouse to charge, release to cast out into the harbor.',
    moveCallout: null,
    dayOver: false, won: false,
    buttons: [],
    shotMode: 0,
  };
  for (let i = 0; i < 26; i++) {
    g.ambient.push({
      x: rand() * 1280, y: 460 + rand() * 180, s: 0.5 + rand() * 1.5,
      dir: rand() < 0.5 ? -1 : 1, speed: 8 + rand() * 26, phase: rand() * 6.28,
      hue: ['#1d6f8a', '#2a8aa8', '#175d78', '#3599b5'][i % 4],
    });
  }
  return g;
}

export function reef(g) { return REEFS[g.reefIdx]; }
export function bait(g) { return BAITS[g.baitIdx]; }
export function rod(g) { return RODS[g.rodIdx]; }
export function debtLeft(g) { return Math.max(0, DEBT_SHELLS - g.debtPaid); }
export function tideRiseFor(g, kg) { return kg * TIDE_PER_KG * reef(g).tideCost; }
export function caughtKinds(g) { return Object.keys(g.caughtSpecies).length; }
export function unsold(g) { return g.catchLog.filter((c) => !c.sold); }
export function unsoldValue(g) { return unsold(g).reduce((a, c) => a + c.price, 0); }

export function say(g, who) {
  const pool = who ? DIALOGUE.filter((d) => d.who === who) : DIALOGUE;
  g.dialogue = pool[Math.floor(g.rand() * pool.length)];
  g.dialogueT = 0;
}

export function banner(g, title, sub) { g.banner = { title, sub, t: 0 }; }

export function splashParticles(g, x, y, n, color, spread) {
  for (let i = 0; i < n; i++) {
    const a = g.rand() * Math.PI * 2, sp = 30 + g.rand() * (spread || 160);
    g.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.5 + g.rand() * 0.9, t: 0, r: 1.5 + g.rand() * 3.5,
      color: color || '#bfe9ff',
    });
  }
}

function advanceClock(g, minutes) {
  g.clockMin += minutes;
  g.tideM += minutes * 0.0035; // the storm tide climbs all day
  if (g.tideM >= FLOOD_M && !g.dayOver) endDay(g, 'tide');
  else if (g.clockMin >= BELL_MIN && !g.dayOver) endDay(g, 'bell');
}

export function startCharge(g) {
  if (g.screen !== 'fish' || g.phase !== 'aim' || g.dayOver) return;
  g.charging = true; g.charge = 0;
}

export function releaseCast(g) {
  if (!g.charging) return;
  g.charging = false;
  if (g.screen !== 'fish' || g.phase !== 'aim' || g.dayOver) return;
  const b = bait(g);
  if ((g.baitStock[b.id] || 0) <= 0) {
    g.message = 'No ' + b.name + ' left — press M for the market, or B to change bait.';
    sfx.warn();
    return;
  }
  if (b.id !== 'crumb' && b.id !== 'bell') g.baitStock[b.id]--;
  g.casts++;
  const power = 520 + g.charge * 620;
  g.hook.x = 581; g.hook.y = 352;
  g.hook.vx = Math.sin(g.aimAngle) * power * 0.38;
  g.hook.vy = -Math.cos(g.aimAngle) * power * 0.58;
  g.phase = 'cast';
  g.message = 'Cast away — out over the harbor water…';
  sfx.cast();
  advanceClock(g, 3);
}

export function hookSet(g) {
  if (g.phase !== 'bite' || !g.fish) return;
  g.phase = 'fight';
  g.tension = 42; g.strain = 0; g.lineOut = 100;
  g.fish.fightT = 0; g.fish.surgeIn = 1.2; g.fish.surging = 0; g.fish.tired = 0;
  g.message = 'HOOKED! Hold SPACE/mouse to reel, release when it surges. C cuts the line.';
  g.moveCallout = { name: 'BELL-TONE SET', sub: 'Hook set inside the ring · bite window +0.4 s', t: 0 };
  say(g, 'WREN');
  sfx.hookSet(); sfx.splash(false);
  splashParticles(g, g.fish.x, waterSurfaceY(g) + 6, 26, '#dff4ff', 200);
}

export function cutLine(g, mercy) {
  if (g.phase !== 'fight' || !g.fish) return;
  const lost = g.fish;
  g.cuts++;
  g.phase = 'aim'; g.fish = null; g.tension = 0; g.strain = 0;
  g.message = 'MERCY CUT — the ' + lost.species.name + ' (' + lost.kg.toFixed(1) +
    ' kg) swims free. Tide saved: ' + tideRiseFor(g, lost.kg).toFixed(2) + ' m.';
  g.moveCallout = { name: 'MERCY CUT', sub: 'Tide saved ' + tideRiseFor(g, lost.kg).toFixed(2) + ' m · catch lost', t: 0 };
  say(g, 'OLD MARLOWE');
  sfx.cut(); sfx.splash(true);
  advanceClock(g, 6);
}

function landFish(g) {
  const f = g.fish;
  const fresh = f.fightT < 14;
  f.price = priceFor(f.species, f.kg, fresh);
  const rise = tideRiseFor(g, f.kg);
  g.tideM += rise;
  g.catchLog.push({ name: f.species.name, kg: f.kg, price: f.price, reef: reef(g).id, sold: false, tier: f.species.tier, glow: f.species.glow });
  g.caughtSpecies[f.species.name] = (g.caughtSpecies[f.species.name] || 0) + 1;
  g.bestKg = Math.max(g.bestKg, f.kg);
  g.phase = 'landed'; g.landedT = 0;
  g.message = 'LANDED: ' + f.species.name + ' · ' + f.kg.toFixed(1) + ' kg · worth ' + f.price +
    ' shells · tide surged +' + rise.toFixed(2) + ' m to ' + g.tideM.toFixed(1) + ' m.';
  g.moveCallout = {
    name: fresh ? 'SPLASH DASH' : 'TIDE-HOOK SURGE',
    sub: (fresh ? 'Landed fast: price +15% · ' : 'Tension held · ') + f.price + ' shells · tide +' + rise.toFixed(2) + ' m',
    t: 0,
  };
  banner(g, f.species.name.toUpperCase(), f.kg.toFixed(1) + ' kg · ' + f.price + ' shells · logbook ' + caughtKinds(g) + ' of 36');
  say(g, g.rand() < 0.5 ? 'WREN' : 'OLD MARLOWE');
  sfx.land();
  splashParticles(g, 640, waterSurfaceY(g) + 4, 60, '#e8f7ff', 260);
  advanceClock(g, 5);
  if (g.tideM >= FLOOD_M && !g.dayOver) endDay(g, 'tide');
}

function snapLine(g) {
  const lost = g.fish;
  g.snaps++;
  g.phase = 'aim'; g.fish = null; g.tension = 0; g.strain = 0;
  g.message = 'LINE SNAPPED — the ' + lost.species.name + ' (' + lost.kg.toFixed(1) +
    ' kg) tore free. Ease off when it surges; a stronger rod helps.';
  say(g, 'OLD MARLOWE');
  sfx.snap(); sfx.splash(true);
  advanceClock(g, 7);
}

export function endDay(g, why) {
  if (g.dayOver) return;
  g.dayOver = true;
  g.phase = 'over';
  g.screen = 'summary';
  g.won = g.debtPaid >= DEBT_SHELLS;
  g.endWhy = why;
  sfx.bell();
  if (g.won) sfx.win(); else sfx.lose();
}

export function sellAll(g) {
  const fish = unsold(g);
  if (!fish.length) { g.message = 'Nothing to sell yet — the harbor is waiting.'; return 0; }
  let total = 0, bonus = 0;
  for (const c of fish) {
    c.sold = true; total += c.price;
    g.soldCount++; g.soldShells += c.price;
    for (const order of ORDERS) {
      if (g.ordersDone[order.id]) continue;
      const match =
        (!order.reef || order.reef === c.reef) &&
        (!order.minKg || c.kg >= order.minKg) &&
        (!order.maxKg || c.kg <= order.maxKg) &&
        (!order.minTier || c.tier >= order.minTier) &&
        (!order.glow || c.glow);
      if (match) {
        g.orderProgress[order.id] = (g.orderProgress[order.id] || 0) + 1;
        if (g.orderProgress[order.id] >= order.count) {
          g.ordersDone[order.id] = true;
          bonus += order.bonus;
        }
      }
    }
  }
  total += bonus;
  g.shells += total;
  // Shells flow straight to Nix and the harbor debt first.
  const pay = Math.min(debtLeft(g), g.shells);
  g.shells -= pay; g.debtPaid += pay;
  g.message = 'Sold ' + fish.length + ' fish for ' + total + ' shells' +
    (bonus ? ' (order bonuses +' + bonus + ')' : '') +
    '. Debt paid: ' + g.debtPaid + ' / ' + DEBT_SHELLS + '.';
  if (bonus) banner(g, 'ORDER FILLED', 'Bonus +' + bonus + ' shells · debt ' + g.debtPaid + ' / ' + DEBT_SHELLS);
  say(g, 'MAMA SURI');
  sfx.coin();
  if (g.debtPaid >= DEBT_SHELLS && !g.dayOver) {
    banner(g, 'DEBT PAID IN FULL', 'The harbor is Wren\u2019s again — keep fishing for glory, or ring the bell (Enter).');
    sfx.win();
  }
  return total;
}

export function buyBait(g, idx) {
  const b = BAITS[idx];
  if (g.shells < b.price) { g.message = 'Not enough shells for ' + b.name + ' (' + b.price + '). Sell fish first.'; sfx.warn(); return; }
  g.shells -= b.price;
  g.baitStock[b.id] = (g.baitStock[b.id] || 0) + (b.id === 'bell' ? 1 : 3);
  g.baitIdx = idx;
  g.message = 'Bought ' + b.name + ' ×' + (b.id === 'bell' ? 1 : 3) + '. Bait selected.';
  sfx.buy();
}

export function buyRod(g, idx) {
  const r = RODS[idx];
  if (g.ownedRods[idx]) { g.rodIdx = idx; g.message = r.name + ' in hand.'; sfx.ui(); return; }
  if (g.shells < r.price) { g.message = 'Not enough shells for ' + r.name + ' (' + r.price + ').'; sfx.warn(); return; }
  g.shells -= r.price; g.ownedRods[idx] = true; g.rodIdx = idx;
  g.message = 'New rod: ' + r.name + ' — strain limit ' + r.strain + ', power ×' + r.power.toFixed(2) + '.';
  sfx.buy();
}

function rivalTick(g, dt) {
  g.rival.nextIn -= dt;
  if (g.rival.nextIn > 0 || g.dayOver) return;
  g.rival.nextIn = 70 + g.rand() * 65;
  const species = pickSpecies(REEFS[Math.floor(Math.pow(g.rand(), 1.5) * 6)].id, 1, g.rand);
  const kg = rollWeightKg(species, 0.8, g.rand);
  const price = Math.round(priceFor(species, kg, false) * 0.85);
  g.rival.fish++; g.rival.kg += kg; g.rival.shells += price;
  g.rival.last = species.name + ' ' + kg.toFixed(1) + ' kg';
  if (g.phase === 'aim') say(g, 'OLD MARLOWE');
}

export function update(g, dt) {
  g.t += dt;
  g.dialogueT += dt;
  if (g.banner) { g.banner.t += dt; if (g.banner.t > 3.4) g.banner = null; }
  if (g.moveCallout) { g.moveCallout.t += dt; if (g.moveCallout.t > 4) g.moveCallout = null; }
  for (const p of g.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  g.particles = g.particles.filter((p) => p.t < p.life);
  for (const a of g.ambient) {
    a.x += a.dir * a.speed * dt;
    if (a.x < -90) a.x = 1370;
    if (a.x > 1370) a.x = -90;
  }
  if (g.shotMode) return;
  rivalTick(g, dt);
  if (g.charging) g.charge = clamp(g.charge + dt * 0.85, 0, 1);
  if (g.screen !== 'fish') return;

  if (g.phase === 'cast') {
    g.hook.vy += 520 * dt; // gravity arcs the cast out over the water
    g.hook.x += g.hook.vx * dt;
    g.hook.y += g.hook.vy * dt;
    const waterY = waterSurfaceY(g);
    if (g.hook.vy > 0 && g.hook.y >= waterY) {
      g.hook.y = waterY;
      g.hook.x = clamp(g.hook.x, 280, 1000);
      g.phase = 'wait'; g.waitT = 0;
      const lure = bait(g).lure * (1 + (g.clockMin - DAY_START_MIN) / 720 * 0.3);
      g.biteIn = (3.2 + g.rand() * 5.5) / lure;
      g.message = 'Hook in the water at ' + reef(g).name + '. Watch for the ring…';
      sfx.plip();
      splashParticles(g, g.hook.x, waterY + 4, 18, '#cdeffb', 130);
    }
  } else if (g.phase === 'wait') {
    advanceClock(g, dt * 0.75);
    g.waitT += dt; g.bobberT += dt;
    g.hook.x += Math.sin(g.t * 0.9) * 6 * dt;
    if (g.waitT >= g.biteIn) {
      const species = pickSpecies(reef(g).id, bait(g).rare, g.rand);
      const kg = rollWeightKg(species, reef(g).sizeMul, g.rand);
      g.fish = {
        species, kg, price: priceFor(species, kg, false),
        x: g.hook.x + (g.rand() < 0.5 ? -70 : 70), y: waterSurfaceY(g) + 40,
        dir: g.rand() < 0.5 ? -1 : 1, fightT: 0, surging: 0, surgeIn: 1, tired: 0,
      };
      g.phase = 'bite';
      g.biteWindow = 1.15 + bait(g).rare * 0.03;
      g.message = 'BITE! Press SPACE / click NOW to set the hook!';
      sfx.bite();
      splashParticles(g, g.hook.x, waterSurfaceY(g) + 4, 22, '#ffffff', 170);
    }
  } else if (g.phase === 'bite') {
    g.biteWindow -= dt;
    if (g.fish) g.fish.x += (g.hook.x - g.fish.x) * dt * 3;
    if (g.biteWindow <= 0) {
      g.phase = 'aim';
      g.message = 'Too slow — the ' + (g.fish ? g.fish.species.name : 'fish') + ' spat the hook and vanished into the deep.';
      g.fish = null;
      advanceClock(g, 5);
    }
  } else if (g.phase === 'fight' && g.fish) {
    advanceClock(g, dt * 0.75);
    const f = g.fish;
    f.fightT += dt;
    f.surgeIn -= dt;
    if (f.surgeIn <= 0 && f.surging <= 0) {
      f.surging = 0.9 + g.rand() * 0.9;
      f.surgeIn = 1.6 + g.rand() * 2.2 - Math.min(0.8, f.tired * 0.05);
      f.dir = g.rand() < 0.5 ? -1 : 1;
      if (f.kg > 18) { sfx.warn(); g.message = 'IT SURGES — release the reel or the line will snap!'; }
    }
    if (f.surging > 0) f.surging -= dt;
    const strength = clamp(f.kg / 26, 0.35, 2.4) * (1 - Math.min(0.55, f.tired * 0.045));
    if (g.reeling) {
      const surgePenalty = f.surging > 0 ? 2.1 : 0.55;
      g.tension += (7 + 24 * strength * surgePenalty - 8 * rod(g).power) * dt * 2.2;
      g.lineOut -= Math.max(1.8, 10.2 * rod(g).power - 3.6 * strength) * dt * (f.surging > 0 ? 0.2 : 1);
      f.tired += dt * (f.surging > 0 ? 0.4 : 1);
      if (Math.random() < dt * 9) sfx.reelTick();
      if (f.surging <= 0 && g.tension > 55 && g.tension < 82 && !f.surgeBonus) {
        f.surgeBonus = true;
        g.moveCallout = { name: 'TIDE-HOOK SURGE', sub: 'Tension held at ' + Math.round(g.tension) + '% · line taken back +38%', t: 0 };
      }
    } else {
      g.tension -= 34 * dt;
      g.lineOut += (f.surging > 0 ? 10 * strength : 2.6) * dt;
      if (f.surging > 0 && g.tension < 30) {
        g.moveCallout = { name: 'SURFACE FEINT', sub: 'Eased through the surge · strain −24', t: 0 };
        g.strain = Math.max(0, g.strain - 24 * dt);
      }
    }
    g.tension = clamp(g.tension, 0, 130);
    if (g.tension > 88) { g.strain += (g.tension - 88) * dt * 1.5; if (Math.random() < dt * 2) sfx.strain(); }
    else g.strain = Math.max(0, g.strain - 16 * dt);
    f.x += f.dir * (26 + f.kg * 1.6) * dt * (f.surging > 0 ? 2.2 : 0.7);
    f.x = clamp(f.x, 300, 980);
    f.y = clamp(waterSurfaceY(g) + 24 + g.lineOut * 1.55 + Math.sin(g.t * 5) * 7, waterSurfaceY(g) + 18, 612);
    if (g.strain >= rod(g).strain) snapLine(g);
    else if (g.lineOut <= 0) landFish(g);
    else if (g.lineOut >= 118) {
      g.phase = 'aim';
      g.message = 'It ran back into the deep water and took the bait with it.';
      g.fish = null; advanceClock(g, 6);
    }
  } else if (g.phase === 'landed') {
    g.landedT += dt;
    if (g.landedT > 2.6 && !g.dayOver) { g.phase = 'aim'; g.fish = null; g.tension = 0; g.strain = 0; }
  }
}

// Y of the harbor water surface: climbs the pier as the tide rises.
export function waterSurfaceY(g) {
  const t = clamp((g.tideM - TIDE_START_M) / (FLOOD_M - TIDE_START_M), 0, 1);
  return 398 + t * 46;
}

export { SPECIES };
