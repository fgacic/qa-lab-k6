// The BASE_URL guard as pure functions (no __ENV, no k6 imports), so k6 and plain node run the same code and a node
// snippet can test it. k6 has no URL global, so the URL is split by hand, and strictly: anything unusual is refused.

/**
 * The host of a base URL, lower-cased, or null when the URL is not a plain `http(s)://host[:port][/]`.
 * Refused: another scheme, userinfo (`http://127.0.0.1:80@example.com` would send requests to example.com while the
 * text before the `@` looks like a local host), a path, query or fragment, and a port that is not digits.
 */
export function hostOf(url) {
  const m = /^https?:\/\/([^/?#]*)(.*)$/i.exec(String(url));
  if (!m) return null;
  const [, authority, rest] = m;
  if (authority.includes('@')) return null;
  if (rest !== '' && rest !== '/') return null; // a path, query or fragment: a base URL has none
  // Bracketed IPv6 (`[::1]:80`) keeps its colons inside the brackets; otherwise the port starts at the last colon.
  const parts = /^(\[[^\]]*\]|[^:]*)(?::(\d*))?$/.exec(authority);
  if (!parts || parts[1] === '') return null;
  return parts[1].toLowerCase();
}

/** True when `url` points at one of `ownHosts` exactly (never a prefix or a subdomain of one). */
export const isOwnHost = (url, ownHosts) => {
  const host = hostOf(url);
  return host !== null && ownHosts.includes(host);
};
