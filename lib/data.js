// Test data, loaded once and shared read-only by every VU: nothing inline in the scenarios. Each list is its own
// SharedArray (k6 shares an array's elements between VUs; wrapping one parsed object would give every VU its own copy).
import { SharedArray } from 'k6/data';

// open() resolves from this file, so the data is found whichever directory k6 is started in.
const catalogueFile = () => JSON.parse(open('../data/catalogue.json'));
const list = (key) => new SharedArray(`catalogue.${key}`, () => catalogueFile()[key]);

export const searchTerms = list('searchTerms');
export const categorySlugs = list('categorySlugs');
export const sorts = list('sorts');
export const priceRanges = list('priceRanges');
export const pages = list('pages');
export const singleUnitProducts = list('singleUnitProducts');

// One small object of scalars, not a list: parsed per VU, a few hundred bytes, so there is nothing worth sharing.
export const checkout = JSON.parse(open('../data/checkout.json'));

/** A uniformly random element; each VU draws its own, nothing is shared between VUs. */
export const pick = (items) => items[Math.floor(Math.random() * items.length)];
