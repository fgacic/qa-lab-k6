// The traffic mix of the load scenarios (average, stress, spike, soak, regression); the breakpoint and API-09 send catalogue reads only (lib/reads.js): one journey per iteration, drawn
// by weight. Browsing dominates, as in a real shop: most visitors look, few sign in, fewer buy. Weights sum to 100.
import { account, browse, cart, checkoutOrder, productDetail, search } from './journeys.js';
import { think } from './think.js';

export const MIX = [
  { weight: 35, journey: browse },
  { weight: 20, journey: search },
  { weight: 20, journey: productDetail },
  { weight: 12, journey: cart },
  { weight: 8, journey: account },
  { weight: 5, journey: checkoutOrder },
];
const TOTAL = MIX.reduce((sum, m) => sum + m.weight, 0);

/** One shopper visit: a journey chosen by weight, then a pause before the next visit. */
export function shopperVisit(ctx) {
  let roll = Math.random() * TOTAL;
  const entry = MIX.find((m) => (roll -= m.weight) < 0) || MIX[0];
  entry.journey(ctx);
  think();
}
