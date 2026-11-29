# Review round 1 (commit 3632fea, "Round 0")

Scored with exactly the two rubrics in `docs/reviews/RUBRIC.md`. Read-only review: nothing was run against the stack.
Run locally: `npx eslint . --max-warnings=0` clean, `actionlint` clean, `k6 inspect` parses all 10 scenarios.

## Scores

- **Score 1 (script quality): 9.45 / 10**
- **Score 2 (coverage): 9.44 / 10** (17.0 of 18 items = 94.44%)

No script has a critical item, so the "any critical caps at 6" rule is not triggered. Deduction sizes used: warning -0.5,
info or small naming issue -0.25. Verified, not assumed:
- Thresholds fail the run: every scenario has real `p(95)`/`rate` thresholds, k6 exits 99 on a breach (`scripts/run.sh:79-80`
  passes the code on), and `breakpoint.js:29-30` uses `abortOnFail` with `delayAbortEval`. The `max>=0` / `count>=0` entries
  (`lib/options.js:26-27`) are deliberate keep-alives, labelled as such, next to real limits.
- `sleep()` is only in `lib/think.js:6-8` (randomised 1-3 s, `config.js:31`), never used to wait for the server.
- `BASE_URL` is env-driven (`lib/config.js:8`) and refused unless the host is 127.0.0.1, localhost or web (`config.js:12-15`).
- Module state is per VU (`lib/session.js:26-27`, `lib/api09.js:35`); test data is a SharedArray (`lib/data.js:5-6`).
- Every request goes through `lib/http.js:40-55`: mandatory `name` tag, status check, `unexpected_status` rate, `http_errors`
  counter classified by status class (`classify`, `http.js:16-25`). Journeys are in `group()` (`lib/journeys.js`).
- Every scenario has `handleSummary` writing `summary.json` and `summary.md` (`lib/summary.js:35-63`).

## 1. Per-script scores

| Script | Score | Deductions (file:line, rubric item) |
|---|---|---|
| smoke.js | 9.75 | -0.25 info: setup/teardown asymmetric. `smoke.js:26,36-38` registers a customer, but the checkout journey leaves an order, so the API keeps the customer (409) and teardown cannot clean it. |
| average.js | 9.50 | -0.25 warning (magic number): `gracefulRampDown: '30s'` inline, `average.js:16`. -0.25 info: `CUSTOMER_POOL` is 20 (`config.js:39`) for 120 VUs, so about 6 VUs share one account (`session.js:33`); the README says "once per user". |
| stress.js | 9.00 | -0.5 warning (scenario does not match its stated type): `profiles.js:21-22` says "close to the measured ceiling", but the run reached 239 req/s (`results/stress/20261129T004812Z/timeline.json`) against a measured 364 reads/s ceiling, and `STRESS_SLACK = 4` (`stress.js:14`) allows 400 ms against a measured 16.8 ms stressed p95 (24x). The threshold can hardly fail and the run never leaves the flat part of the curve. -0.25 warning (magic): `gracefulRampDown: '30s'`, `stress.js:18`. -0.25 info: 300 VUs on 20 accounts (`config.js:39`). |
| spike.js | 9.25 | -0.25 warning (magic): `gracefulRampDown: '10s'`, `spike.js:22`. -0.25 info: `SPIKE_SLACK = 20` (`spike.js:16,28`) gives a 2000 ms limit against a measured 138 ms spike p95, which is very permissive (the comment explains it). -0.25 info: 600 VUs on 20 accounts, about 30 VUs per account (`config.js:39`). |
| soak.js | 9.50 | -0.25 warning (magic): `gracefulRampDown: '30s'`, `soak.js:17`. -0.25 info: 120 VUs on 20 accounts, so those accounts' `GET /invoices` lists grow all run, which could confound the drift the soak looks for (`config.js:39`; the measured p95 did not drift). |
| breakpoint.js | 9.50 | -0.25 warning (magic): `preAllocatedVUs: 50`, `breakpoint.js:26`. -0.25 info: no `dropped_iterations` guard on an open-model ramp, so a run whose VUs ran out would read as a ceiling (`breakpoint.js:28-32`; `regression.js:25` does have one). |
| recovery.js | 9.00 | -0.5 warning (scenario does not match its stated type as measured): the committed recovery runs sent 40 reads/s (`results/recovery/*/summary.md:5`, 44% of the 90/s average load), but `profiles.js:60` now says 90, so the current script has no committed run. -0.25 warning (magic): `preAllocatedVUs: 20`, `recovery.js:13`. -0.25 info: `sloThresholds(1,'recovered')` (`recovery.js:24`, `options.js:40-41`) puts write and checkout thresholds on a reads-only scenario; they pass on zero samples (the 0.0 ms rows in `results/recovery/*/summary.md`) and add nothing. (Net rounded to 9.00.) |
| cache-flush.js | 9.25 | -0.25 warning (magic): `preAllocatedVUs: 20`, `cache-flush.js:31`. -0.25 info: the probe account registered in setup (`cache-flush.js:70`) is never deleted, so there is no teardown. -0.25 info: `sloThresholds(1,'measure')` (`cache-flush.js:57`) includes a checkout threshold with no checkout traffic. (Net rounded to 9.25.) |
| cache.js | 9.75 | -0.25 warning (magic): `maxDuration: '5m'`, `cache.js:27`. |
| regression.js | 9.50 | -0.25 warning (magic): `preAllocatedVUs: 10`, `regression.js:19`. -0.25 info: constant load from t=0 with no warm-up, and thresholds not phase-scoped (`regression.js:23`). There is no committed regression result showing 3x slack is enough. |
| **Average** | **9.45** | (9.75 + 9.5 + 9.0 + 9.25 + 9.5 + 9.5 + 9.0 + 9.25 + 9.75 + 9.5) / 10 = 94.5 / 10 |

Observations with no deduction (not rubric items, but they affect trust):
- `lib/session.js:34-35`: a failed sign-in is cached as `{token: undefined}` for 4 minutes, so that VU silently skips the
  account and checkout journeys. The one failed check is the only trace.
- `lib/options.js:9-22`: `perRoute()` lists 12 names; `PUT /carts/{id}/product/quantity`, `DELETE /carts/{id}/product/{id}`,
  `GET /carts/{id}`, `GET /invoices`, `GET /favorites`, `GET /invoices/{id}` are tagged but get no latency row in `summary.md`.
- `group_duration` is committed only as one aggregate, not per journey.

## 2. Coverage table (18 items)

| # | Item | Score | Evidence (paths) | Missing for anything under 1 |
|---|---|---|---|---|
| 1 | Smoke | 1 | `results/smoke/20261129T003316Z, 003441Z, 003603Z/` (summary.md, report.html); README "What it tests", Results row | |
| 2 | Average load | 1 | `results/average/20261129T004026Z/` (steady 95.3 req/s, read p95 12.4 ms, matches README) | |
| 3 | Stress | 1 | `results/stress/20261129T004812Z/` (239.3 req/s stressed, 16.8 ms) | |
| 4 | Breakpoint | 1 | `results/breakpoint/20261129T000901Z/timeline.json` (first breach 363.8/s, 371.3 ms); earlier probe `20261128T234303Z` | |
| 5 | Spike | 1 | `results/spike/20261129T005732Z/` (432.4 req/s spike phase; 138.1 ms; recovered 12.6 ms) | |
| 6 | Soak | 1 | `results/soak/20261129T010340Z/` (12.2/11.5/10.7 ms early/middle/late; API memory 55.8-67.6 MiB in `docker-stats.csv`) | |
| 7 | Anonymous browse (list, filter, paginate) | 1 | rows `GET /products`, `GET /products?filter` in the average/soak `summary.md`; README journey table | |
| 8 | Search | 1 | row `GET /products/search`; README journey table | |
| 9 | Product detail + related | 1 | rows `GET /products/{id}`, `/related` | |
| 10 | Cart (create, add, change qty, remove) | 1 | rows `POST /carts`, `POST /carts/{id}`; the quantity and remove steps appear only as passing checks in `summary.json`, with no latency row (see observations) | |
| 11 | Sign in + account reads | 1 | rows `POST /users/login`, `GET /users/me`; `/invoices` and `/favorites` have no latency row | |
| 12 | Checkout (invoice from a cart) | 1 | row `POST /invoices` (kind:checkout threshold judged in average, stress, soak) | |
| 13 | Capacity | 1 | `results/breakpoint/20261129T000901Z/timeline.json`; README "Capacity" (364 reads/s) | |
| 14 | First bottleneck (docker stats) | 1 | `timeline.json` peak_cpu api 485.7, db 2.8, k6 37.8; `docker-stats.csv`; README "The first bottleneck…" | |
| 15 | API-09 cost | 1 | `results/api09/20261129T012927Z/comparison.md`; `results/cache-flush/*reads-only*` and `*with-writes*`; README matches every figure | |
| 16 | Cache effect (cold vs warm, max_age=120) | 1 | `results/cache/20261128T233226Z/` (8.1 / 5.6 / 5.7 ms) and `20261129T014142Z/` (7.9 / 5.5 / 5.5); README "The cache effect" | |
| 17 | Recovery (after spike and after breakpoint) | 0.5 | after the spike: `results/spike/.../timeline.json` phases `settling`/`recovered` (fine). After the breakpoint: `results/recovery/20261129T000242Z`, `20261129T001351Z` | The committed runs are at 40 reads/s with an older profile; `profiles.js:60` now says 90/s (and 200 max VUs). The current recovery script has no committed result. The run the README cites (16.8 ms) started at host load 16.15 (`meta.json`). |
| 18 | Repeatability (3x, variance stated) | 0.5 | `results/repeatability/average-20261129T014148Z/repeatability.md/.json` (CV 7.6% on 2 clean of 3 runs); a 4th run `results/average/20261129T090833Z-repeat-20261129T090801Z-1/` is committed but not aggregated | README:104 itself says "In progress". There is no set of three clean runs and no variance over three. |

Score 2 = 17.0 / 18 = 94.44% / 10 = **9.44**.

Kept-out items (not counted): README "What I chose not to cover, and why" (lines 126-133) gives one sentence for each of
the seven reports (throttled 60/min), admin catalogue writes (each flushes the cache), failed sign-ins (423 lock) and
TOTP/PDF (no meaningful load path). Present.

## 3. README / results mismatches

1. README:75 ("host load below 4 at the start of each run") and README:49 ("Heavy runs only start below a 1-minute load of 4")
   are false in `meta.json`:
   - recovery started at 6.91 and 16.15. Recovery is classed heavy at `scripts/run.sh:19`, and the 16.15 run is the one whose
     16.8 ms p95 README:84 quotes.
   - soak 4.15, smoke 4.98 / 6.15 / 5.01, cache 4.05 and 7.45 (the cache run README:102 quotes is the 7.45 one).
2. README:84 and the "What it tests" table describe recovery at 40/s; `lib/profiles.js:58-60` and `recovery.js` now say 90/s,
   `maxVUs` 200. Results and script disagree.
3. README:32 "sign in (once per user ...)": `config.js:39` uses 20 accounts for 120 to 600 VUs, so accounts are shared (about 6 to 30 VUs each).
4. README:104 says the repeatability set is being rerun, but a rerun (`090833Z`) is already committed and not aggregated.
   README Results average row says errors 0; `repeatability.md` shows 1 unexpected answer in each of the first two repeat runs.
5. README:88 pairs "432 req/s" (the spike-phase mean) with "447% CPU" (the whole-run peak, at a 496 req/s peak bucket): mixed statistics.
6. README:71 "Every run writes ... report.html": `results/cache/*` have no `report.html` (and `results/api09/` holds only the comparison).
7. Provenance: every `meta.json` says `lab_commit: ca9b07d` (the scaffold). The committed results were produced before the
   Round 0 commit, which changed profiles and config, so a reader cannot match results to scripts by commit.
8. Verified matching (no mismatch): average 95.3 req/s and 12.4 ms; stress 239 req/s and 16.8 ms; spike 432 req/s, 138.1 / 12.6 ms,
   DB 35.8%; soak 12.2 / 11.5 / 10.7 ms; breakpoint 363.8/s, 371.3 ms, API 485.7%, DB 2.8%, k6 37.8%; every API-09 table figure;
   cache 8.1 / 5.6 / 5.7 ms, 147 reads; repeatability CV 7.6%; smoke 7-80 ms.

## 4. Prioritised fix list (smallest effective change first)

To raise Score 2 (each is +0.5 of 18, about +0.28 points):
1. **Repeatability (item 18):** finish the three-run set (the `090833Z` run is run 1 of a new set). Run two more at host load
   below 4, aggregate with the existing script into `results/repeatability/`, and replace README:104 with the three-run variance.
2. **Recovery (item 17):** rerun `npm run breakpoint` at the current profile (90/s) on a quiet host (load below 4), commit it,
   and change README:84 and the table to the 90/s figure. Drop or flag the 40/s runs.

To raise Score 1 (each item states the rubric item it fixes):
3. Warning, magic numbers: move `gracefulRampDown` and `preAllocatedVUs` into `lib/profiles.js` as named constants
   (`average.js:16`, `stress.js:18`, `soak.js:17`, `spike.js:22`, `breakpoint.js:26`, `cache-flush.js:31`, `recovery.js:13`,
   `regression.js:19`) and `maxDuration` in `cache.js:27`. About +0.25 for each of nine scripts.
4. Warning, scenario matches its type (stress): raise `STRESS_VUS` until the stressed phase approaches the measured ceiling, set
   `STRESS_SLACK` from the measured stressed p95 (for example 2x, not 24x), and rewrite `profiles.js:21-22`. +0.5.
5. Warning, scenario matches its type (recovery): item 2 above also fixes this. +0.5.
6. Info, thresholds on traffic that exists: give `sloThresholds` a reads-only option for `recovery.js:24` and `cache-flush.js:57`
   so no write or checkout threshold passes on zero samples. +0.25 each.
7. Info, shared state: size `CUSTOMER_POOL` to the VU count of the scenario (or register accounts per VU range) in `config.js:39`,
   and keep the README's "once per user" true. +0.25 for average, stress, spike, soak.
8. Info, setup/teardown: delete the probe account in a `cache-flush.js` teardown; document the 409 for smoke. +0.25 each.
9. Info/robustness: do not cache a failed sign-in in `lib/session.js:34-35`; add `dropped_iterations` thresholds to
   `breakpoint.js`, `recovery.js` and `cache-flush.js` (as `regression.js:25` does).
10. Honesty (needed for "explained"): correct README:49 and 75 to the measured load at start (or rerun the flagged runs), fix the
    mean-versus-peak pairing at README:88, correct the `report.html` claim at README:71, and stamp results with the commit that holds
    the scripts that produced them.
