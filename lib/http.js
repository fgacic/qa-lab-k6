// One request helper for every scenario: JSON headers, a stable `name` tag (so ids in URLs never blow up the metric
// cardinality), a check on the status, and every unexpected answer counted by its status class.
import http from 'k6/http';
import { check } from 'k6';
import { Counter, Rate } from 'k6/metrics';
import { BASE_URL } from './config.js';

// Unexpected answers, tagged with `status` and `class` (5xx, auth, throttled, …), so the summary says what failed.
export const httpErrors = new Counter('http_errors');
// Share of requests whose status was not the expected one; the scenarios put their error threshold on it.
export const unexpectedStatus = new Rate('unexpected_status');

// Without Accept: application/json, Laravel answers a validation error with a 302 to the home page instead of a 422.
// Diagnosis: the first few unexpected answers of each VU are logged with the start of their body, so a rare error
// (e.g. one 400 in ~1,500 cart journeys) says what it was on the next run. Module state is per VU in k6 (every VU has
// its own JavaScript runtime), so the cap is per VU and needs no locking. Capped, so a failing run cannot flood the log.
const LOG_UNEXPECTED_PER_VU = 3;
const BODY_PREVIEW_CHARS = 200;
let unexpectedLogged = 0;

const JSON_HEADERS = { Accept: 'application/json', 'Content-Type': 'application/json' };

export function classify(status) {
  if (status === 0) return 'network'; // timeout, refused or reset: no HTTP answer at all
  if (status >= 500) return '5xx';
  if (status === 429) return 'throttled';
  if (status === 423) return 'locked';
  if (status === 401 || status === 403) return 'auth';
  if (status >= 400) return '4xx';
  if (status >= 300) return '3xx';
  return 'other';
}

/**
 * Sends one request and checks it.
 * @param {string} method
 * @param {string} path      path with real ids, e.g. `/products/01M…`
 * @param {object} opts
 * @param {string} opts.name the route template, e.g. `GET /products/{id}`: the tag every metric is grouped by
 * @param {object} [opts.body]   JSON body
 * @param {string} [opts.token]  bearer token
 * @param {number[]} [opts.expect] the statuses that count as success (default 200)
 * @param {object} [opts.checks] extra named checks on the response
 * @param {object} [opts.tags]   extra tags (e.g. { kind: 'write' })
 * @param {object} [opts.headers] extra headers (e.g. If-None-Match)
 */
export function request(method, path, opts) {
  const prepared = prepare(method, path, opts);
  const res = http.request(...prepared.args);
  judge(res, prepared.meta);
  return res;
}

/**
 * Sends several requests of one method at once (http.batch) and judges each response exactly like request() does:
 * its own name tag, status check, unexpected_status and http_errors class. For setup and teardown, where a few
 * hundred accounts are created or deleted and the PHP workers can hash passwords in parallel. Not for load: the
 * shopper journeys stay one request at a time, like a person.
 * @param {string} method
 * @param {Array<[string, object]>} requests [path, opts] pairs, opts as for request()
 * @returns {object[]} the responses, in the order of `requests`
 */
export function batch(method, requests) {
  const prepared = requests.map(([path, opts]) => prepare(method, path, opts));
  const responses = http.batch(prepared.map((p) => p.args));
  responses.forEach((res, i) => judge(res, prepared[i].meta));
  return responses;
}

/** The arguments for http.request (also the entries of http.batch) and what judge() needs afterwards. */
function prepare(method, path, opts) {
  const { name, body, token, expect = [200], checks = {}, tags = {}, headers = {} } = opts;
  const allTags = { name, ...tags };
  const params = {
    headers: { ...JSON_HEADERS, ...headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    tags: allTags,
    // Marks only the expected statuses as passed in http_req_failed, so a 304 or 204 is not counted as a failure.
    responseCallback: http.expectedStatuses(...expect),
  };
  return { args: [method, `${BASE_URL}${path}`, body === undefined ? null : JSON.stringify(body), params], meta: { name, expect, checks, allTags } };
}

/** The check, the unexpected_status rate and, for an unexpected answer, the classified error counter. */
function judge(res, { name, expect, checks, allTags }) {
  const statusOk = expect.includes(res.status);
  check(res, { [`${name}: status ${expect.join('|')}`]: () => statusOk, ...(statusOk ? checks : {}) }, allTags);
  unexpectedStatus.add(!statusOk, allTags);
  if (!statusOk) {
    httpErrors.add(1, { ...allTags, status: String(res.status), class: classify(res.status) });
    if (unexpectedLogged < LOG_UNEXPECTED_PER_VU) {
      unexpectedLogged++;
      const detail = String(res.body || res.error || '').slice(0, BODY_PREVIEW_CHARS);
      console.warn(`unexpected ${res.status} on ${name} (expected ${expect.join('|')}): ${detail}`);
    }
  }
}

export const get = (path, opts) => request('GET', path, opts);
export const post = (path, opts) => request('POST', path, opts);
export const put = (path, opts) => request('PUT', path, opts);
export const patch = (path, opts) => request('PATCH', path, opts);
export const del = (path, opts) => request('DELETE', path, opts);

/** Reads a JSON field without throwing on an error page, so a bad answer fails a check instead of the iteration. */
export function field(res, selector) {
  try {
    return res.json(selector);
  } catch {
    return undefined;
  }
}
