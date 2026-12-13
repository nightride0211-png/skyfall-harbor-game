// Deterministic staged scenes for screenshots (?shot=1..4&seed=N).
// Each shot is the real game in a rich, honest mid-day state: same renderer,
// same panels, same numbers the systems actually produce.

import { DIALOGUE } from './config.js';
import { SPECIES, priceFor } from './species.js';
import { splashParticles } from './world.js';

function seedCatchLog(g, rows) {
  g.catchLog = rows.map(([name, kg, sold]) => {
    const s = SPECIES.find((sp) => sp.name === name);
    return {
      name, kg, price: priceFor(s, kg, false), reef: s.reef,
      sold: !!sold, tier: s.tier, glow: s.glow,
    };
  });
  g.caughtSpecies = {};
  for (const c of g.catchLog) g.caughtSpecies[c.name] = (g.caughtSpecies[c.name] || 0) + 1;
  g.soldCount = g.catchLog.filter((c) => c.sold).length;
  g.soldShells = g.catchLog.filter((c) => c.sold).reduce((a, c) => a + c.price, 0);
  g.bestKg = Math.max(...g.catchLog.map((c) => c.kg));
}

function commonDay(g) {
  seedCatchLog(g, [
    ['Candle Minnow', 1.2, true], ['Roof Perch', 2.6, true], ['Moth Eel', 3.8, true],
    ['Chime Sardine', 1.4, true], ['Pell\u2019s Haddock', 5.1, true], ['Vesper Trout', 4.2, true],
    ['Bronze Ling', 8.4, true], ['Curtain Goby', 1.9, true], ['Chimney Wrasse', 4.6, true],
    ['Coin Dace', 2.8, false], ['Barrel Cod', 7.2, false], ['Gutter Koi', 6.3, false],
    ['Ilsa\u2019s Ribbonfish', 7.8, false], ['Static Sprat', 2.1, false],
  ]);
  g.shells = 86;
  // Sold fish + three filled order bonuses (60+80+70), minus shells in hand.
  g.debtPaid = g.soldShells + 210 - g.shells;
  g.skyM = 34.6;
  g.clockMin = 13 * 60 + 24;
  g.casts = 17; g.cuts = 1; g.snaps = 1;
  g.reefIdx = 3;
  g.baitIdx = 3;
  g.baitStock = { crumb: 99, moth: 2, shrimp: 4, squid: 5, pearl: 1, bell: 0, star: 0, heart: 0 };
  g.rodIdx = 1; g.ownedRods = [true, true, false, false, false, false];
  g.rival = { name: 'OLD MARLOWE', shells: 512, kg: 61.4, fish: 11, nextIn: 999, last: 'Tolling Pike 12.6 kg' };
  g.orderProgress = { o1: 3, o3: 2, o7: 5, o2: 0, o5: 1, o10: 2 };
  g.ordersDone = { o1: true, o3: true, o7: true };
  g.t = 7.35;
}

export function stageShot(g, shot) {
  g.shotMode = shot;
  commonDay(g);
  if (shot === 1) {
    // Cover: the giant on the line, mid-air between sea and town.
    const species = SPECIES.find((s) => s.name === 'The Captain\u2019s Regret');
    g.screen = 'fish'; g.phase = 'fight';
    g.fish = { species, kg: 31.4, price: priceFor(species, 31.4, false), x: 648, y: 318, dir: 1, fightT: 6, surging: 0, surgeIn: 9, tired: 3 };
    g.tension = 71; g.strain = 38; g.lineOut = 46; g.reeling = true;
    g.dialogue = DIALOGUE.find((d) => d.text.startsWith('That one is heavy'));
    g.moveCallout = { name: 'SKY-HOOK SURGE', sub: 'Tension held at 71% · line taken back +38%', t: 0.4 };
    g.message = 'A 31.4 kg legend: land it for ~' + g.fish.price + ' shells — but the sky sinks 5.8 m. C = mercy cut.';
    splashParticles(g, 648, 300, 46, '#e8f7ff', 240);
    g.particles.forEach((p) => { p.t = p.life * 0.35; });
  } else if (shot === 2) {
    // The reeling fight, close and costly, in the Storm Mouth.
    g.reefIdx = 4;
    g.skyM = 29.8; g.clockMin = 15 * 60 + 47;
    seedCatchLog(g, [
      ['Candle Minnow', 1.2, true], ['Roof Perch', 2.6, true], ['Moth Eel', 3.8, true],
      ['Awning Carp', 5.4, true], ['Gutter Koi', 6.3, true], ['First-Light Ray', 11.2, true],
      ['Chime Sardine', 1.4, true], ['Pell\u2019s Haddock', 5.1, true], ['Vesper Trout', 4.2, true],
      ['Bronze Ling', 8.4, true], ['Tolling Pike', 12.6, true], ['Curtain Goby', 1.9, true],
      ['Chimney Wrasse', 4.6, true], ['Coin Dace', 2.8, true], ['Barrel Cod', 7.2, true],
      ['Static Sprat', 2.1, false], ['Gale Mackerel', 6.9, false],
    ]);
    g.shells = 92;
    g.debtPaid = g.soldShells + 210 - g.shells;
    g.rival.shells = 688; g.rival.fish = 14;
    const species = SPECIES.find((s) => s.name === 'Thunder Tuna');
    g.screen = 'fish'; g.phase = 'fight';
    g.fish = { species, kg: 24.8, price: priceFor(species, 24.8, false), x: 612, y: 342, dir: -1, fightT: 11, surging: 0.8, surgeIn: 9, tired: 6 };
    g.tension = 93; g.strain = 96; g.lineOut = 63; g.reeling = false;
    g.dialogue = DIALOGUE.find((d) => d.text.startsWith('That is not a fish'));
    g.moveCallout = { name: 'ROOF-SKIM FEINT', sub: 'Eased through the surge · strain −24 · fish tires', t: 0.4 };
    g.message = 'SURGE! Release the reel or the Pier-Oak rod (strain 96/125) snaps.';
    splashParticles(g, 612, 322, 40, '#e8f7ff', 220);
    g.particles.forEach((p) => { p.t = p.life * 0.3; });
  } else if (shot === 3) {
    // Market: what the day was worth so far.
    g.screen = 'market'; g.phase = 'aim';
    g.dialogue = DIALOGUE.find((d) => d.text.startsWith('Orders on the board'));
    g.message = 'Sell the bucket, fill orders, buy bait — the bell rings at 18:00.';
  } else if (shot === 4) {
    // Logbook + sky-reef map, late day.
    g.screen = 'log'; g.phase = 'aim';
    g.skyM = 27.9; g.clockMin = 16 * 60 + 12;
    seedCatchLog(g, [
      ['Candle Minnow', 1.2, true], ['Roof Perch', 2.6, true], ['Moth Eel', 3.8, true],
      ['Awning Carp', 5.4, true], ['Gutter Koi', 6.3, true], ['First-Light Ray', 11.2, true],
      ['Chime Sardine', 1.4, true], ['Pell\u2019s Haddock', 5.1, true], ['Vesper Trout', 4.2, true],
      ['Bronze Ling', 8.4, true], ['Tolling Pike', 12.6, true], ['Curtain Goby', 1.9, true],
      ['Chimney Wrasse', 4.6, true], ['Ilsa\u2019s Ribbonfish', 7.8, true], ['Snag Catfish', 9.7, true],
      ['Coin Dace', 2.8, true], ['Barrel Cod', 7.2, true], ['Cargo Grouper', 11.8, false],
      ['Static Sprat', 2.1, true], ['Gale Mackerel', 6.9, false], ['Crown Tetra', 2.4, false],
    ]);
    g.shells = 64;
    g.debtPaid = Math.min(1140, g.soldShells + 210 - g.shells);
    g.rival.shells = 742; g.rival.fish = 16;
    g.dialogue = DIALOGUE.find((d) => d.text.startsWith('Twelve hundred shells'));
    g.message = '21 of 36 species logged. The Throne still hides its king.';
  }
  return g;
}
