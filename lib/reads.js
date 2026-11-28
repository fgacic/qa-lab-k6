// One catalogue read per call, drawn from the same bounded set of pages, filters, searches and products as the
// journeys. Used where the load is an arrival rate of requests (breakpoint, API-09, regression) rather than shoppers.
import { catalogue, pick } from './data.js';
import { field, get } from './http.js';

const READ = { tags: { kind: 'read' } };
const isPage = { 'a page of products': (r) => Array.isArray(field(r, 'data')) };

const READS = [
  { weight: 25, read: () => get(`/products?page=${pick(catalogue.pages)}`, { name: 'GET /products', checks: isPage, ...READ }) },
  {
    weight: 20,
    read: () =>
      get(`/products?by_category_slug=${pick(catalogue.categorySlugs)}&sort=${pick(catalogue.sorts)}&page=1`, {
        name: 'GET /products?filter',
        checks: isPage,
        ...READ,
      }),
  },
  { weight: 15, read: () => get(`/products/search?q=${pick(catalogue.searchTerms)}`, { name: 'GET /products/search', ...READ }) },
  {
    weight: 25,
    read: (ctx) => {
      const id = pick(ctx.productIds);
      return get(`/products/${id}`, { name: 'GET /products/{id}', checks: { 'the product asked for': (r) => field(r, 'id') === id }, ...READ });
    },
  },
  { weight: 10, read: (ctx) => get(`/products/${pick(ctx.productIds)}/related`, { name: 'GET /products/{id}/related', ...READ }) },
  { weight: 5, read: () => get('/categories/tree', { name: 'GET /categories/tree', ...READ }) },
];
const TOTAL = READS.reduce((sum, r) => sum + r.weight, 0);

/** One weighted catalogue read. */
export function catalogueRead(ctx) {
  let roll = Math.random() * TOTAL;
  return (READS.find((r) => (roll -= r.weight) < 0) || READS[0]).read(ctx);
}
