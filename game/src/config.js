// TIDEFALL HARBOR — shared constants and the named world.
// A harbor fishing game: land 1,200 shells of fish before the 18:00 bell,
// while the storm tide climbs toward the market stalls.

export const VIEW = { w: 1280, h: 720 };
export const TITLE = 'TIDEFALL HARBOR';
export const RULE_LINE = 'Land 1,200 shells of fish before the 18:00 bell — the tide is climbing to the market.';
export const DEBT_SHELLS = 1200;
export const TIDE_START_M = 1.2;
export const FLOOD_M = 6.0;
export const TIDE_PER_KG = 0.02; // metres the tide surges per kilogram hauled in
export const DAY_START_MIN = 6 * 60;
export const BELL_MIN = 18 * 60;

export const REEFS = [
  { id: 'lantern', name: 'Lantern Shallows', depth: '2–6 m deep', hue: '#ffd98a', danger: 1,
    note: 'Warm shallows by the market pier. Small fish, quick bites.', tideCost: 0.9, sizeMul: 0.8 },
  { id: 'bell', name: 'Bell Tower Deep', depth: '8–14 m deep', hue: '#8fd8ff', danger: 2,
    note: 'Cold current under the bell tower. Steady, honest fish.', tideCost: 1.0, sizeMul: 1.0 },
  { id: 'kelp', name: 'Kelp Forest', depth: '6–12 m deep', hue: '#7fe0a8', danger: 2,
    note: 'Kelp curtains sway over the harbor floor. Snags hide giants.', tideCost: 1.05, sizeMul: 1.1 },
  { id: 'wreck', name: 'The Sunken Wreck', depth: '14–22 m deep', hue: '#ffb37f', danger: 3,
    note: 'A ship on the harbor floor. Its cargo still glitters.', tideCost: 1.15, sizeMul: 1.25 },
  { id: 'storm', name: 'Storm Mouth', depth: '18–28 m deep', hue: '#c9a7ff', danger: 4,
    note: 'Where the storm tide pours in. Heavy fish, heavier weather.', tideCost: 1.3, sizeMul: 1.45 },
  { id: 'throne', name: 'The Drowned Throne', depth: '30 m+ deep', hue: '#ff8fa3', danger: 5,
    note: 'The deepest water in the harbor. Legends only.', tideCost: 1.5, sizeMul: 1.7 },
];

export const BAITS = [
  { id: 'crumb', name: 'Pier Crumb', price: 0, lure: 1.0, rare: 0, note: 'Free. Fish are polite about it.' },
  { id: 'moth', name: 'Lantern Moth', price: 6, lure: 1.25, rare: 1, note: 'Glows. Shallows fish cannot resist.' },
  { id: 'shrimp', name: 'Harbor Shrimp', price: 12, lure: 1.4, rare: 2, note: 'Netted off the pier posts at dawn.' },
  { id: 'squid', name: 'Ink Squid Strip', price: 20, lure: 1.55, rare: 3, note: 'For fish that hunt by smell.' },
  { id: 'pearl', name: 'Crushed Pearl', price: 34, lure: 1.7, rare: 5, note: 'Old Marlowe swears by it. Loudly.' },
  { id: 'bell', name: 'Bell-Tone Lure', price: 48, lure: 1.85, rare: 6, note: 'Rings softly as it sinks. Reusable.' },
  { id: 'star', name: 'Star Jelly', price: 70, lure: 2.0, rare: 8, note: 'Washed up on the pier after clear nights.' },
  { id: 'heart', name: 'Heart of the Deep', price: 110, lure: 2.3, rare: 12, note: 'One bite. Make it count.' },
];

export const RODS = [
  { id: 'broom', name: 'Broom-Handle Rod', price: 0, power: 1.0, strain: 100, note: 'Wren built it. It mostly works.' },
  { id: 'pier', name: 'Pier-Oak Rod', price: 90, power: 1.2, strain: 125, note: 'Cut from the oldest pier post.' },
  { id: 'kite', name: 'Kite-Spar Rod', price: 180, power: 1.4, strain: 150, note: 'Bends like it remembers flying.' },
  { id: 'bellrod', name: 'Bell-Bronze Rod', price: 320, power: 1.65, strain: 185, note: 'Hums when a giant takes the hook.' },
  { id: 'mast', name: 'Wreck-Mast Rod', price: 520, power: 1.9, strain: 225, note: 'Salvaged from the Sunken Wreck.' },
  { id: 'throne', name: 'Thronewood Rod', price: 800, power: 2.2, strain: 280, note: 'For the fish that raise the tide.' },
];

export const TOWNSFOLK = [
  'Wren (you)', 'Old Marlowe', 'Pell the Bell-Keeper', 'Mama Suri', 'Tobin the Roofer',
  'Ilsa Net-Mender', 'Captain Yara', 'Fenn the Lantern Boy', 'Widow Cress', 'Brother Ansel',
  'Nix the Shell-Counter', 'Grandma Odde', 'Piotr the Pierwright', 'Little Juno',
];

// Every spoken line in the game, grouped by speaker. Counted for the footer strip.
export const DIALOGUE = [
  { who: 'WREN', text: 'Easy, tide. I only need twelve hundred shells.' },
  { who: 'WREN', text: 'That one is heavy. The whole pier felt it.' },
  { who: 'WREN', text: 'Cut the line or flood the market? Choose, Wren.' },
  { who: 'WREN', text: 'Come up gently. The stalls are behind me.' },
  { who: 'WREN', text: 'One more cast. The bell can wait one more cast.' },
  { who: 'WREN', text: 'Marlowe is watching. Reel like you mean it.' },
  { who: 'OLD MARLOWE', text: 'Ha! The tide jumped a finger-width on that one!' },
  { who: 'OLD MARLOWE', text: 'Forty years I have fished this pier, girl.' },
  { who: 'OLD MARLOWE', text: 'Cut it loose, Wren. Pride floods markets.' },
  { who: 'OLD MARLOWE', text: 'That fish owes me money from last spring.' },
  { who: 'OLD MARLOWE', text: 'You reel like your grandmother. That is praise.' },
  { who: 'OLD MARLOWE', text: 'The Throne fish is mine. It told me so.' },
  { who: 'PELL', text: 'Tide at one metre and climbing. Mind my bell.' },
  { who: 'PELL', text: 'When the water reaches the stalls, I ring.' },
  { who: 'PELL', text: 'Every kilo you haul in, the tide leans closer.' },
  { who: 'MAMA SURI', text: 'Fresh harbor fish! Still dripping on the pier!' },
  { who: 'MAMA SURI', text: 'Heavy ones pay well, Wren. Heavy ones cost us.' },
  { who: 'MAMA SURI', text: 'Bring me something with a story attached.' },
  { who: 'TOBIN', text: 'I tar the roofs. You raise the tide. Fair trade?' },
  { who: 'TOBIN', text: 'That splash just washed my whole street.' },
  { who: 'ILSA', text: 'Nets in, nets out. The tide decides.' },
  { who: 'ILSA', text: 'Your line sang just then. A big one, yes?' },
  { who: 'CAPTAIN YARA', text: 'My ship rides the tide, waiting for your mistakes.' },
  { who: 'CAPTAIN YARA', text: 'Sailors fear storms. We fear good fishing.' },
  { who: 'FENN', text: 'I lit forty lanterns. The fish can see us now!' },
  { who: 'FENN', text: 'Spray! The harbor is throwing water again!' },
  { who: 'WIDOW CRESS', text: 'My husband fished the Throne. The deep remembers.' },
  { who: 'WIDOW CRESS', text: 'Sell the small ones, dear. Spare the stalls.' },
  { who: 'BROTHER ANSEL', text: 'The tide below is a sermon we can hear splashing.' },
  { who: 'BROTHER ANSEL', text: 'Greed raises more than water, child.' },
  { who: 'NIX', text: 'Twelve hundred shells. I count. I always count.' },
  { who: 'NIX', text: 'Debt paid, harbor saved. Simple arithmetic.' },
  { who: 'GRANDMA ODDE', text: 'In my day the tide never climbed this fast.' },
  { who: 'GRANDMA ODDE', text: 'We fished it up, love. Bit by bit.' },
  { who: 'PIOTR', text: 'Pier holds. Piers always hold. Mostly.' },
  { who: 'PIOTR', text: 'Stand where I nailed twice, Wren.' },
  { who: 'LITTLE JUNO', text: 'I saw a fish bigger than the bell tower!' },
  { who: 'LITTLE JUNO', text: 'When I grow up I will fish the moon down.' },
  { who: 'WREN', text: 'Tide-Hook Surge — now, while it turns!' },
  { who: 'WREN', text: 'Hold… hold… let it run, then take it back.' },
  { who: 'OLD MARLOWE', text: 'That is not a fish. That is weather with fins.' },
  { who: 'PELL', text: 'Six hours to the bell. Spend them wisely.' },
  { who: 'MAMA SURI', text: 'Orders on the board, Wren. Fill them, earn double.' },
  { who: 'WREN', text: 'For the harbor. For the stalls. For twelve hundred shells.' },
  { who: 'NIX', text: 'Rival tally updated. Marlowe is not slowing down.' },
  { who: 'CAPTAIN YARA', text: 'If the tide floods, my crew rows. If not, we starve.' },
  { who: 'GRANDMA ODDE', text: 'Every harbor owes the tide something, love.' },
  { who: 'WREN', text: 'There. The tide rose, and our debt sank.' },
];

// Market orders: sell the named catch, earn the bonus on top of its price.
export const ORDERS = [
  { id: 'o1', who: 'Mama Suri', want: '3 Lantern Shallows fish', reef: 'lantern', count: 3, bonus: 60 },
  { id: 'o2', who: 'Brother Ansel', want: '1 fish over 15 kg', minKg: 15, count: 1, bonus: 90 },
  { id: 'o3', who: 'Captain Yara', want: '2 Bell Tower Deep fish', reef: 'bell', count: 2, bonus: 80 },
  { id: 'o4', who: 'Widow Cress', want: '4 small fish under 4 kg', maxKg: 4, count: 4, bonus: 55 },
  { id: 'o5', who: 'Tobin the Roofer', want: '2 Kelp Forest fish', reef: 'kelp', count: 2, bonus: 95 },
  { id: 'o6', who: 'Nix the Shell-Counter', want: '1 rare fish (tier 4+)', minTier: 4, count: 1, bonus: 140 },
  { id: 'o7', who: 'Grandma Odde', want: '5 fish of any kind', count: 5, bonus: 70 },
  { id: 'o8', who: 'Ilsa Net-Mender', want: '2 Sunken Wreck fish', reef: 'wreck', count: 2, bonus: 130 },
  { id: 'o9', who: 'Little Juno', want: '1 fish over 25 kg', minKg: 25, count: 1, bonus: 180 },
  { id: 'o10', who: 'Fenn the Lantern Boy', want: '3 glowing species', glow: true, count: 3, bonus: 85 },
  { id: 'o11', who: 'Piotr the Pierwright', want: '2 Storm Mouth fish', reef: 'storm', count: 2, bonus: 200 },
  { id: 'o12', who: 'Pell the Bell-Keeper', want: '1 Throne fish, any size', reef: 'throne', count: 1, bonus: 300 },
];

export const WEATHER = [
  { hour: '06:00', sky: 'Glass calm', tide: 'Tide low', bite: '+0%' },
  { hour: '08:00', sky: 'Lantern breeze', tide: 'Tide rising', bite: '+10%' },
  { hour: '10:00', sky: 'Harbor drizzle', tide: 'Tide rising', bite: '+15%' },
  { hour: '12:00', sky: 'Sun on the water', tide: 'Tide mid', bite: '+20%' },
  { hour: '14:00', sky: 'Kelp shadows', tide: 'Tide high', bite: '+10%' },
  { hour: '16:00', sky: 'Storm mouths open', tide: 'Tide high', bite: '+30%' },
  { hour: '18:00', sky: 'THE BELL RINGS', tide: 'Day ends', bite: '—' },
];

export const MOVES = [
  { name: 'TIDE-HOOK SURGE', note: 'Reel hard as the fish turns: +38% line taken back' },
  { name: 'SURFACE FEINT', note: 'Ease off at the splash: strain −24, fish tires' },
  { name: 'BELL-TONE SET', note: 'Set the hook on the ring: bite window +0.4 s' },
  { name: 'KELP-THREAD', note: 'Lean A/D through kelp: snag chance halved' },
  { name: 'MERCY CUT', note: 'Cut a giant loose: tide saved, catch lost' },
  { name: 'SPLASH DASH', note: 'Land it before the splash fades: +15% price' },
];

export function fmtClock(min) {
  const h = Math.floor(min / 60), m = Math.floor(min % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
