// The two actors of the API-09 experiment besides the readers:
//   the writer: one admin product write (PATCH, same price back), which runs Cache::flush() and empties the API's
//               whole file cache (API-09);
//   the probe:  a signed-out token asking for /users/me. The token blacklist lives in that same cache, so after a
//               flush the API accepts the token again (API-43). Counted, not failed: it is a known defect being measured.
import { Counter } from 'k6/metrics';
import { field, get, patch } from './http.js';
import { TOKEN_REUSE_MS } from './config.js';
import { adminSession, signIn, signOut } from './session.js';

export const productWrites = new Counter('product_writes');
export const revokedAccepted = new Counter('revoked_token_accepted');
export const revokedRefused = new Counter('revoked_token_refused');

/** setup(): the product the writer edits, and its price, so each write puts back the value it found. */
export function writerTarget(productId) {
  const res = get(`/products/${productId}`, { name: 'GET /products/{id}', tags: { phase: 'setup' } });
  return { id: productId, price: field(res, 'price') };
}

/** One admin product write. Same price as before: the catalogue never changes, the flush still happens. */
export function writeProduct(target) {
  const res = patch(`/products/${target.id}`, {
    name: 'PATCH /products/{id}',
    token: adminSession(),
    body: { price: target.price },
    checks: { 'the write succeeded': (r) => field(r, 'success') === true },
    tags: { kind: 'admin-write' },
  });
  if (res.status === 200) productWrites.add(1);
}

// The probe VU's signed-out token. Renewed before the 5-minute JWT lifetime, so a 401 always means "signed out", never
// "expired". Per VU (k6 gives every VU its own module state), and only one VU runs the probe.
let revoked;

/** Asks for /users/me with a signed-out token: 401 is correct; 200 means a flush made the API forget the sign-out. */
export function probeRevokedToken(account) {
  if (!revoked || Date.now() - revoked.at > TOKEN_REUSE_MS) {
    const token = signIn(account.email, account.password, 'POST /users/login (probe)');
    if (!token) return;
    signOut(token);
    revoked = { token, at: Date.now() };
  }
  const res = get('/users/me', { name: 'GET /users/me (signed out)', token: revoked.token, expect: [401, 200], tags: { kind: 'probe' } });
  if (res.status === 200) revokedAccepted.add(1);
  else if (res.status === 401) revokedRefused.add(1);
}
