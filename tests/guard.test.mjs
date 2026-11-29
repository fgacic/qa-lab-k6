// The BASE_URL guard (lib/guard.js), run with plain node: `npm run test:guard`.
// lib/config.js reads __ENV at import time and cannot load in node, so the own-host list is passed explicitly here
// (it mirrors OWN_HOSTS in lib/config.js: the loopback names, and no compose service name).
import test from 'node:test';
import assert from 'node:assert/strict';
import { hostOf, isOwnHost } from '../lib/guard.js';

const OWN_HOSTS = ['127.0.0.1', 'localhost'];

const allowed = ['http://127.0.0.1:8093', 'http://localhost:8093/', 'https://LOCALHOST:8093', 'http://127.0.0.1'];
const refused = [
  // userinfo
  'http://127.0.0.1:80@example.com',
  'http://user:pw@127.0.0.1',
  // fragments and queries hiding a host
  'http://example.com#@127.0.0.1',
  'http://127.0.0.1?x=1',
  'http://127.0.0.1#frag',
  // look-alikes
  'http://127.0.0.1.example.com',
  'http://localhost.evil.com',
  // other schemes
  'ftp://127.0.0.1:8093',
  'file://localhost/etc/passwd',
  'javascript:alert(1)',
  // paths
  'http://127.0.0.1:8093/products',
  // bad ports
  'http://127.0.0.1:abc',
  'http://127.0.0.1:80:80',
  'http://127.0.0.1:80a',
  // IPv6, empty, padded, backslash tricks
  'http://[::1]:8093',
  '',
  ' http://127.0.0.1:8093',
  'http://127.0.0.1:8093 ',
  'http://127.0.0.1\\@example.com',
  'http://example.com\\@127.0.0.1',
  // the compose service name is no longer an own host
  'http://web',
  'http://web:8093',
  // scheme-less
  '127.0.0.1:8093',
];

for (const url of allowed) {
  test(`allowed: ${url}`, () => assert.equal(isOwnHost(url, OWN_HOSTS), true));
}
for (const url of refused) {
  test(`refused: ${JSON.stringify(url)}`, () => assert.equal(isOwnHost(url, OWN_HOSTS), false));
}

test('hostOf lower-cases the host and drops the port', () => {
  assert.equal(hostOf('https://LOCALHOST:8093'), 'localhost');
});
test('hostOf returns null for a URL with userinfo', () => {
  assert.equal(hostOf('http://user:pw@127.0.0.1'), null);
});
