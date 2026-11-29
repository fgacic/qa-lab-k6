// The six user journeys every load scenario is built from. Each runs inside a group(), so its requests and its
// duration (group_duration{group:::…}) are reported per journey, and pauses between steps are randomised think time.
import { group } from 'k6';
import { categorySlugs, checkout, pages, pick, priceRanges, searchTerms, sorts } from './data.js';
import { del, field, get, post, put } from './http.js';
import { customerSession } from './session.js';
import { think } from './think.js';

const READ = { tags: { kind: 'read' } };
const WRITE = { tags: { kind: 'write' } };
// Page numbers and cart quantities, named so no journey carries a bare literal.
const FIRST_PAGE = 1;
const NEXT_PAGE = 2; // the page a shopper scrolls on to
const ONE_UNIT = 1;
// The quantity change in the cart journey: 2 exercises the update, stays far under Toolshop's 99-unit limit, and
// never asks for more than one unit of a product that can only be bought singly (data/catalogue.json singleUnitProducts).
const CHANGED_QUANTITY = 2;
const isPage = { 'a page of products': (r) => Array.isArray(field(r, 'data')) };

/** Anonymous browse: the first page, the category tree and brands, a filtered and sorted list, then the next page. */
export function browse() {
  group('browse', () => {
    get(`/products?page=${FIRST_PAGE}`, { name: 'GET /products', checks: isPage, ...READ });
    get('/categories/tree', { name: 'GET /categories/tree', ...READ });
    get('/brands', { name: 'GET /brands', ...READ });
    think();
    const filter = `by_category_slug=${pick(categorySlugs)}&sort=${pick(sorts)}`;
    get(`/products?${filter}&page=${FIRST_PAGE}`, { name: 'GET /products?filter', checks: isPage, ...READ });
    think();
    get(`/products?between=${pick(priceRanges)}&page=${pick(pages)}`, {
      name: 'GET /products?filter',
      checks: isPage,
      ...READ,
    });
  });
}

/** Search for a term, then its second page as a shopper scrolling on. */
export function search() {
  group('search', () => {
    const q = pick(searchTerms);
    get(`/products/search?q=${q}`, {
      name: 'GET /products/search',
      checks: { 'search finds the term': (r) => field(r, 'total') >= 1 },
      ...READ,
    });
    think();
    get(`/products/search?q=${q}&page=${NEXT_PAGE}`, { name: 'GET /products/search', ...READ });
  });
}

/** A product page: the product and its related products. */
export function productDetail(ctx) {
  group('product detail', () => {
    const id = pick(ctx.productIds);
    get(`/products/${id}`, {
      name: 'GET /products/{id}',
      checks: { 'the product asked for': (r) => field(r, 'id') === id },
      ...READ,
    });
    get(`/products/${id}/related`, { name: 'GET /products/{id}/related', ...READ });
  });
}

/** A new cart with two lines: add, change a quantity, remove a line, read it back. Returns the cart id. */
export function cart(ctx) {
  let cartId;
  group('cart', () => {
    cartId = field(post('/carts', { name: 'POST /carts', expect: [201], ...WRITE }), 'id');
    if (!cartId) return; // the failed create is already counted; nothing to add to
    const [first, second] = [pick(ctx.productIds), pick(ctx.productIds)];
    post(`/carts/${cartId}`, { name: 'POST /carts/{id}', body: { product_id: first, quantity: ONE_UNIT }, ...WRITE });
    think();
    post(`/carts/${cartId}`, { name: 'POST /carts/{id}', body: { product_id: second, quantity: ONE_UNIT }, ...WRITE });
    put(`/carts/${cartId}/product/quantity`, {
      name: 'PUT /carts/{id}/product/quantity',
      body: { product_id: first, quantity: CHANGED_QUANTITY },
      ...WRITE,
    });
    think();
    if (second !== first) {
      del(`/carts/${cartId}/product/${second}`, { name: 'DELETE /carts/{id}/product/{id}', expect: [204], ...WRITE });
    }
    get(`/carts/${cartId}`, {
      name: 'GET /carts/{id}',
      checks: { 'the cart keeps one line': (r) => (field(r, 'cart_items') || []).length === 1 },
      ...READ,
    });
  });
  return cartId;
}

/** A signed-in customer reads their account: profile, orders and favourites. */
export function account(ctx) {
  group('account', () => {
    const token = customerSession(ctx.customers);
    if (!token) return;
    get('/users/me', { name: 'GET /users/me', token, checks: { 'my own profile': (r) => Boolean(field(r, 'email')) }, ...READ });
    think();
    get('/invoices', { name: 'GET /invoices', token, ...READ });
    get('/favorites', { name: 'GET /favorites', token, ...READ });
  });
}

/** Checkout: a cart with one product turned into an invoice, then the order read back. */
export function checkoutOrder(ctx) {
  group('checkout', () => {
    const token = customerSession(ctx.customers);
    if (!token) return;
    const cartId = field(post('/carts', { name: 'POST /carts', expect: [201], ...WRITE }), 'id');
    if (!cartId) return;
    post(`/carts/${cartId}`, { name: 'POST /carts/{id}', body: { product_id: pick(ctx.productIds), quantity: ONE_UNIT }, ...WRITE });
    think();
    const order = post('/invoices', {
      name: 'POST /invoices',
      token,
      expect: [201],
      body: { ...ctx.address, payment_method: checkout.paymentMethod, payment_details: {}, cart_id: cartId },
      checks: { 'an invoice number': (r) => /^INV-/.test(field(r, 'invoice_number') || '') },
      tags: { kind: 'checkout' },
    });
    const invoiceId = field(order, 'id');
    if (invoiceId) get(`/invoices/${invoiceId}`, { name: 'GET /invoices/{id}', token, ...READ });
  });
}
