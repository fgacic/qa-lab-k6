// Test data, loaded once and shared read-only by every VU (SharedArray): nothing inline in the scenarios.
import { SharedArray } from 'k6/data';

// open() resolves from this file, so the data is found whichever directory k6 is started in.
export const catalogue = new SharedArray('catalogue', () => [JSON.parse(open('../data/catalogue.json'))])[0];
export const checkout = new SharedArray('checkout', () => [JSON.parse(open('../data/checkout.json'))])[0];

/** A uniformly random element; each VU draws its own, nothing is shared between VUs. */
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
