// Waits until the self-hosted API answers like a seeded shop: it lists products (polled), then the seeded admin signs
// in once (never in the loop: the API locks an account after three failed sign-ins, and the scenarios rely on it).
const api = process.env.BASE_URL ?? 'http://127.0.0.1:8093';
const deadline = Date.now() + Number(process.env.WAIT_TIMEOUT_MS ?? 180_000);
const get = (path, init = {}) => fetch(`${api}${path}`, { ...init, signal: AbortSignal.timeout(5000) });

let state;
for (;;) {
  try {
    const res = await get('/products');
    state = res.ok && (await res.json()).total >= 1 ? 'ok' : `GET /products answered ${res.status} without products`;
  } catch (e) {
    state = e.cause?.code ?? e.message;
  }
  if (state === 'ok' || Date.now() > deadline) break;
  await new Promise((resolve) => setTimeout(resolve, 2000));
}
if (state === 'ok') {
  const login = await get('/users/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'admin@practicesoftwaretesting.com', password: 'welcome01' }),
  });
  if (!login.ok) state = `the seeded admin cannot sign in (${login.status})`;
}
if (state !== 'ok') {
  console.error(`The Toolshop API did not become healthy: ${state}`);
  process.exit(1);
}
console.log(`The Toolshop API is up: ${api}`);
