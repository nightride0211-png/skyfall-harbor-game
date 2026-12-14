// Market arithmetic shared by the stall screen and the day summary:
// what the catch is worth, what orders remain, and how the day is going.

import { ORDERS, DEBT_SHELLS, REEFS } from './config.js';
import { SPECIES } from './species.js';
import { unsold, unsoldValue, debtLeft, caughtKinds } from './world.js';

export function orderRows(g) {
  return ORDERS.map((order) => ({
    order,
    progress: Math.min(order.count, g.orderProgress[order.id] || 0),
    done: !!g.ordersDone[order.id],
  }));
}

export function ordersDoneCount(g) {
  return ORDERS.filter((o) => g.ordersDone[o.id]).length;
}

export function dayWorth(g) {
  return {
    soldShells: g.soldShells,
    unsoldShells: unsoldValue(g),
    unsoldFish: unsold(g).length,
    debtPaid: g.debtPaid,
    debtLeft: debtLeft(g),
    debtPct: Math.round((g.debtPaid / DEBT_SHELLS) * 100),
    kinds: caughtKinds(g),
    totalKinds: SPECIES.length,
    bestKg: g.bestKg,
    casts: g.casts,
    cuts: g.cuts,
    snaps: g.snaps,
    rivalShells: g.rival.shells,
    rivalFish: g.rival.fish,
    aheadOfRival: g.soldShells + unsoldValue(g) - g.rival.shells,
  };
}

export function reefCatchCounts(g) {
  const counts = {};
  for (const reef of REEFS) counts[reef.id] = 0;
  for (const c of g.catchLog) counts[c.reef] = (counts[c.reef] || 0) + 1;
  return counts;
}

export function priceBoardRows(g) {
  // One row per ground: today's best-paying species there, for the stall board.
  return REEFS.map((reef) => {
    const pool = SPECIES.filter((s) => s.reef === reef.id);
    const best = pool.reduce((a, s) => (s.price > a.price ? s : a), pool[0]);
    const caughtHere = g.catchLog.filter((c) => c.reef === reef.id).length;
    return { reef, best, caughtHere };
  });
}

export function verdictLine(g) {
  const w = dayWorth(g);
  if (g.debtPaid >= DEBT_SHELLS) return 'Debt paid in full. The harbor, the pier and the tide are Wren\u2019s again.';
  if (w.debtPct >= 75) return 'So close — Nix almost smiled. The harbor survives on credit and courage.';
  if (w.debtPct >= 40) return 'Half the debt drowned in shells. Marlowe offers a loan. Wren refuses.';
  return 'The debt stands. Tomorrow Wren casts again — the tide is not going anywhere. Up, maybe.';
}
