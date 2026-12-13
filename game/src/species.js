// The 36 named sky-fish of Skyfall Harbor — six in each of the six sky-reefs.
// tier 1 common … 6 legend. price is shells per kilogram at Mama Suri's stall.

export const SPECIES = [
  // Lantern Shallows
  { name: 'Candle Minnow', reef: 'lantern', tier: 1, kg: [0.4, 1.6], price: 14, glow: true, hue: '#ffd98a', note: 'Flickers like a lit window.' },
  { name: 'Roof Perch', reef: 'lantern', tier: 1, kg: [0.8, 3.2], price: 12, glow: false, hue: '#f2a65a', note: 'Nests above the bakery chimney.' },
  { name: 'Moth Eel', reef: 'lantern', tier: 2, kg: [1.5, 5.0], price: 18, glow: true, hue: '#ffe9b8', note: 'Drawn to Fenn\u2019s lanterns.' },
  { name: 'Awning Carp', reef: 'lantern', tier: 2, kg: [2.5, 7.5], price: 16, glow: false, hue: '#e07a5f', note: 'Drips on market stalls all day.' },
  { name: 'Gutter Koi', reef: 'lantern', tier: 3, kg: [3.0, 9.0], price: 26, glow: false, hue: '#f4f1de', note: 'Orange patches, rooftop manners.' },
  { name: 'First-Light Ray', reef: 'lantern', tier: 4, kg: [6.0, 16.0], price: 40, glow: true, hue: '#fff3c4', note: 'Its shadow is a sunrise.' },
  // Bell Tower Deep
  { name: 'Chime Sardine', reef: 'bell', tier: 1, kg: [0.5, 2.0], price: 13, glow: false, hue: '#a8dadc', note: 'Schools ring like small bells.' },
  { name: 'Pell\u2019s Haddock', reef: 'bell', tier: 2, kg: [2.0, 6.5], price: 19, glow: false, hue: '#7fb3d5', note: 'Named for the bell-keeper. He denies it.' },
  { name: 'Vesper Trout', reef: 'bell', tier: 2, kg: [1.8, 5.5], price: 22, glow: false, hue: '#5e8b7e', note: 'Bites only when prayers end.' },
  { name: 'Bronze Ling', reef: 'bell', tier: 3, kg: [4.0, 11.0], price: 30, glow: false, hue: '#b08968', note: 'Scales the colour of old bells.' },
  { name: 'Tolling Pike', reef: 'bell', tier: 4, kg: [7.0, 18.0], price: 44, glow: false, hue: '#457b9d', note: 'You hear it before you see it.' },
  { name: 'The Ninth Toll', reef: 'bell', tier: 5, kg: [14.0, 30.0], price: 68, glow: true, hue: '#caf0f8', note: 'Pell counts eight bells. This is the ninth.' },
  // Hanging Kelp Forest
  { name: 'Curtain Goby', reef: 'kelp', tier: 1, kg: [0.6, 2.4], price: 14, glow: false, hue: '#95d5b2', note: 'Hides in kelp that hangs like drapes.' },
  { name: 'Chimney Wrasse', reef: 'kelp', tier: 2, kg: [1.6, 5.2], price: 20, glow: false, hue: '#52b788', note: 'Warm-water fish, smoke-cured.' },
  { name: 'Ilsa\u2019s Ribbonfish', reef: 'kelp', tier: 3, kg: [3.5, 10.0], price: 32, glow: true, hue: '#b7e4c7', note: 'Long as a mended net, twice as pretty.' },
  { name: 'Snag Catfish', reef: 'kelp', tier: 3, kg: [5.0, 14.0], price: 28, glow: false, hue: '#40916c', note: 'Whiskers tangle every line nearby.' },
  { name: 'Emerald Sturgeon', reef: 'kelp', tier: 4, kg: [9.0, 22.0], price: 52, glow: false, hue: '#2d6a4f', note: 'Roe like green glass beads.' },
  { name: 'Grandmother Kelpback', reef: 'kelp', tier: 5, kg: [18.0, 38.0], price: 74, glow: false, hue: '#1b4332', note: 'Odde swears she is older than the harbor.' },
  // The Upside Wreck
  { name: 'Coin Dace', reef: 'wreck', tier: 2, kg: [1.2, 4.0], price: 26, glow: true, hue: '#e9c46a', note: 'Swallowed the ship\u2019s small change.' },
  { name: 'Barrel Cod', reef: 'wreck', tier: 2, kg: [3.0, 9.0], price: 24, glow: false, hue: '#bc6c25', note: 'Lives in a barrel. Pays no rent.' },
  { name: 'Yara\u2019s Marlin', reef: 'wreck', tier: 4, kg: [10.0, 26.0], price: 58, glow: false, hue: '#264653', note: 'The captain wants her flag back.' },
  { name: 'Cargo Grouper', reef: 'wreck', tier: 3, kg: [6.0, 16.0], price: 36, glow: false, hue: '#606c38', note: 'Full of somebody else\u2019s spices.' },
  { name: 'Sextant Shark', reef: 'wreck', tier: 5, kg: [16.0, 36.0], price: 82, glow: false, hue: '#495057', note: 'Navigates by hunger alone.' },
  { name: 'The Captain\u2019s Regret', reef: 'wreck', tier: 6, kg: [24.0, 48.0], price: 120, glow: true, hue: '#ffd60a', note: 'It sank upward with the ship. It waits.' },
  // Storm Mouth
  { name: 'Static Sprat', reef: 'storm', tier: 2, kg: [0.8, 3.0], price: 24, glow: true, hue: '#cdb4db', note: 'Crackles when it leaves the water.' },
  { name: 'Gale Mackerel', reef: 'storm', tier: 3, kg: [3.0, 9.5], price: 34, glow: false, hue: '#7b6d8d', note: 'Faster than the weather it rides.' },
  { name: 'Hail Halibut', reef: 'storm', tier: 4, kg: [8.0, 20.0], price: 55, glow: false, hue: '#a2d2ff', note: 'Flat, cold, and furious.' },
  { name: 'Thunder Tuna', reef: 'storm', tier: 5, kg: [15.0, 34.0], price: 88, glow: false, hue: '#3a506b', note: 'Its splash is heard three streets away.' },
  { name: 'Cyclone Eel', reef: 'storm', tier: 5, kg: [12.0, 28.0], price: 92, glow: true, hue: '#9d4edd', note: 'Swims in circles. So does the storm.' },
  { name: 'Mother of Weather', reef: 'storm', tier: 6, kg: [26.0, 52.0], price: 135, glow: true, hue: '#e0aaff', note: 'Cut her loose and the sky forgives you.' },
  // The Drowned Throne
  { name: 'Crown Tetra', reef: 'throne', tier: 3, kg: [1.0, 3.5], price: 48, glow: true, hue: '#ffb3c1', note: 'Tiny fish, royal bearing.' },
  { name: 'Sceptre Pike', reef: 'throne', tier: 4, kg: [6.0, 15.0], price: 70, glow: false, hue: '#c9184a', note: 'Points at whoever should rule.' },
  { name: 'Widow\u2019s Leviathan', reef: 'throne', tier: 5, kg: [18.0, 40.0], price: 105, glow: false, hue: '#590d22', note: 'Cress still sets it a place at table.' },
  { name: 'Thronewood Carp', reef: 'throne', tier: 4, kg: [9.0, 21.0], price: 66, glow: false, hue: '#a4133c', note: 'Its scales are carved like chair backs.' },
  { name: 'The Drowned King', reef: 'throne', tier: 6, kg: [30.0, 60.0], price: 160, glow: true, hue: '#ff8fa3', note: 'Land him and the sky drops a full metre.' },
  { name: 'Skyfall Itself', reef: 'throne', tier: 6, kg: [38.0, 72.0], price: 200, glow: true, hue: '#fff0f3', note: 'The reason the sea is up there at all.' },
];

export function speciesInReef(reefId) {
  return SPECIES.filter((s) => s.reef === reefId);
}

// Weighted pick: rarer tiers need better bait (rareBoost) and deeper reefs.
export function pickSpecies(reefId, rareBoost, rand) {
  const pool = speciesInReef(reefId);
  let total = 0;
  const weights = pool.map((s) => {
    const w = Math.pow(0.42, s.tier - 1) * (1 + rareBoost * 0.16 * (s.tier - 1));
    total += w;
    return w;
  });
  let roll = rand() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[0];
}

export function rollWeightKg(species, sizeMul, rand) {
  const [lo, hi] = species.kg;
  const t = Math.pow(rand(), 1.6); // most fish modest, a few monsters
  return Math.round((lo + (hi - lo) * t) * sizeMul * 10) / 10;
}

// Price grows with weight but with diminishing returns: a 30 kg legend is a
// fortune (~1,000 shells), not three harbors. Fresh landings earn +15%.
export function priceFor(species, kg, freshBonus) {
  const base = species.price * Math.pow(Math.max(0.2, kg), 0.68) * 0.70;
  return Math.max(2, Math.round(base * (freshBonus ? 1.15 : 1)));
}
