// Signing in. A VU signs in once and reuses its token until shortly before it expires: per VU, not per iteration.
import exec from 'k6/execution';
import { ADMIN, TOKEN_REUSE_MS } from './config.js';
import { field, get, post } from './http.js';

/** Signs in and returns the access token; a failed sign-in fails its check and returns undefined. */
export function signIn(email, password, name = 'POST /users/login') {
  const res = post('/users/login', {
    name,
    body: { email, password },
    tags: { kind: 'write' }, // a sign-in writes (token, auth cache): judged by the write SLO
    checks: { 'sign-in returns a token': (r) => Boolean(field(r, 'access_token')) },
  });
  return field(res, 'access_token');
}

export const signInAdmin = () => signIn(ADMIN.email, ADMIN.password, 'POST /users/login (admin)');

/** Signs out; the token goes on the API's blacklist (kept in its cache, which is why API-43 exists). */
export function signOut(token) {
  get('/users/logout', { name: 'GET /users/logout', token, tags: { kind: 'write' } });
}

// Module state lives in the VU's own JavaScript runtime: k6 gives every VU a separate copy, so this cache is never
// shared between VUs and cannot skew another VU's results.
let current;
let admin;

/** This VU's customer session: its pooled account (from setup) and a token renewed before the 5-minute JWT expires. */
export function customerSession(pool) {
  const now = Date.now();
  if (!current || now - current.signedInAt > TOKEN_REUSE_MS) {
    // Setup registers one account per peak VU, so this is that VU's own account; the modulo only guards a VU id past the pool.
    const account = pool[(exec.vu.idInTest - 1) % pool.length];
    const token = signIn(account.email, account.password);
    // A failed sign-in is never cached, so the next iteration tries again instead of skipping the account for 4 minutes.
    current = token ? { token, signedInAt: now } : undefined;
  }
  return current?.token;
}

/** This VU's admin token, renewed like a customer's. Only the single API-09 writer uses it. */
export function adminSession() {
  const now = Date.now();
  if (!admin || now - admin.signedInAt > TOKEN_REUSE_MS) {
    const token = signInAdmin();
    admin = token ? { token, signedInAt: now } : undefined; // not cached when it failed: the next write retries
  }
  return admin?.token;
}
