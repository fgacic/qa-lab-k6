# Round 3 review (independent, read-only, commit 05d7285)

Scored with exactly the two rubrics in `docs/reviews/RUBRIC.md`. `round-1.md`, `round-2.md` and `HISTORY.md` were not read.
Checks run: `eslint . --max-warnings=0` (clean), `k6 inspect` on all 10 scenarios (all parse), `actionlint` (clean), `git status` (clean tree).
No k6 run, no request to 127.0.0.1:8093.

## 1. Scores

| | Score |
|---|---|
| **Score 1: script quality** (mean of 10 scripts) | **8.93** |
| **Score 2: coverage** (17.5 of 18 = 97.22%, divided by 10) | **9.72** |

The rubric gives no point values for deductions. I used: critical -3 and cap 6 (none found, so the cap never applies), warning -0.5, info -0.25, from 10.
Score 2: the rubric-literal count is 18/18 (10.00). I took 0.5 off the spike item because "explained" includes honesty and its README cell contradicts the committed timeline (section 4, M1). Without that deduction the score would be 10.00.

## 2. Score 1: per-script table

Each script is judged with the lib/ files it imports. "Shared" deductions come from a lib file and apply to every script that imports it.

Shared findings:
- **S1 (warning, magic numbers / inline test data):** `lib/journeys.js:16,23,41,65-72` carry literal page numbers (`page=1`, `page=2`) and cart quantities (`1`, `2`) inline instead of in `data/` or named constants. Hits every script that imports `journeys.js`: smoke, average, stress, spike, soak, regression.
- **S2 (warning, BASE_URL guard is bypassable):** `lib/config.js:12-13` takes the host with `split(/[/:]/)[0]`. `BASE_URL=http://127.0.0.1:80@example.com` passes the guard (host parsed as `127.0.0.1`), but the request goes to example.com (checked with `new URL`). The guard is the lab's only defence against load on a host it doesn't run. Not a critical, because no such load was sent, but "guarded" is only true for honest typos. Hits all 10 scripts.

Verified OK, no deduction: every threshold can fail the run (exit 99; `breakpoint.js:30-31` use `abortOnFail`); every request goes through `lib/http.js:47` with a `name` tag and a status check (`http.js:58`); errors are counted by status class (`http.js:23-32, 61`); `sleep()` appears only in `lib/think.js:7`, randomised, never as synchronisation; module state is per VU (`http.js:19`, `session.js:26-27`, `api09.js:35`); sign-in is per VU, cached for 4 minutes (`session.js:30-40`); `setup()`/`teardown()` exist wherever data is created; `handleSummary` writes JSON and Markdown (`lib/summary.js:35-63`); longest script is 105 lines; phases are tagged and judged one by one; each profile number has its reason in `lib/profiles.js`.

| Script | Score | Deductions (file:line, rubric item) |
|---|---|---|
| `scenarios/smoke.js` | **9.00** | S1 -0.5 (warning); S2 -0.5 (warning). |
| `scenarios/average.js` | **9.00** | S1 -0.5 (warning); S2 -0.5 (warning). |
| `scenarios/stress.js` | **8.75** | S1 -0.5; S2 -0.5; -0.25 (info, comments disagree with the committed run): `stress.js:3` says the API was at "~300% CPU", but that is the breach bucket (`timeline.json` `first_read_slo_breach.api_cpu_pct` 299.9), the run's peak was 486%; `stress.js:14` / `profiles.js:58` say buckets "204-413 ms", the committed buckets over 100 ms are 177 (ramp-up), 358, 214, 120, 415 and 118 ms. |
| `scenarios/spike.js` | **8.50** | S1 -0.5; S2 -0.5; -0.5 (warning, no steady phase before the surge): `profiles.js:75` tags the 1-minute 0→120 ramp as `baseline`. The committed timeline shows `baseline` averaging 50.4 req/s (not the ~96 of average load), and the surge starts the instant 120 VUs is reached. `spike.js:29` therefore judges a ramp, and "from average" (`spike.js:1`) is never held. |
| `scenarios/soak.js` | **9.00** | S1 -0.5; S2 -0.5. Not deducted: 25 minutes is short for a soak, but `profiles.js:83` justifies it and API memory 56.5-70.7 MiB over the run (`docker-stats.csv`) agrees with "no leak at this length". |
| `scenarios/breakpoint.js` | **9.25** | S2 -0.5; -0.25 (info, misleading comment): `breakpoint.js:17` calls the ramp "a staircase", but `ramping-arrival-rate` interpolates linearly between stage targets, so there are no plateaus. The cumulative-p95 abort lag (`breakpoint.js:4-7`) is disclosed and the capacity figure is taken from the bucket timeline, so no deduction. |
| `scenarios/recovery.js` | **9.25** | S2 -0.5; -0.25 (info): `recovery.js:1-3` only means "recovery" when run straight after the breakpoint (`scripts/breakpoint.sh`). Run alone it is a 90 reads/s average-rate test, and nothing in the script guards or records that an overload came first. |
| `scenarios/cache-flush.js` | **9.00** | S2 -0.5; -0.5 (warning, magic number): `cache-flush.js:69` has a bare `- 1` tolerance in the writer threshold, unnamed. |
| `scenarios/cache.js` | **9.25** | S2 -0.5; -0.25 (info): `cache.js:22-25` says "Measured 1.4x (cold 6.8 ms, warm 4.7 ms)", but the three committed runs show cold 6.4-6.6 and warm 4.5-4.6 ms (1.42-1.43x). The 20x headroom on `cache.js:42-43` is acknowledged at `cache.js:35-36` and the tight `checks{phase:*}==1` and verdict checks carry the verdict, so no deduction. |
| `scenarios/regression.js` | **8.25** | S1 -0.5; S2 -0.5; -0.5 (warning, gate cannot detect a regression): `regression.js:3-6` / `profiles.js:131-136` set `CI_SLACK = 3`, so read p95 must exceed 300 ms (p99 750 ms) while the committed run measured 15.8 ms (about 19x headroom). Only a clear break fails it. The comment concedes it is "a first guess"; -0.25 (info, possibly stale comment): `regression.js:5` says "no CI run exists", but the README and `f9e2fbd` describe regression runs on main feeding a trend. I could not check the CI history offline. |
| **Mean** | **8.93** | (9.00 + 9.00 + 8.75 + 8.50 + 9.00 + 9.25 + 9.25 + 9.00 + 9.25 + 8.25) / 10 = 89.25 / 10 |

Cap check: no critical in any script, so nothing is held to 6. None of the six critical items (thresholds that cannot fail, no `check()`, fixed `sleep()` sync, hard-coded host, shared mutable state, load to a foreign host) was found.

Result provenance (`git diff <lab_commit> 05d7285 -- scenarios lib data`):
- Smoke, regression, breakpoint, recovery, spike, cache-flush and cache ran on `0339c86`. Only `lib/profiles.js` differs now (comments plus one constant edit): same scripts.
- Average, soak and the average repeat set ran on `f9e2fbd` / `e65b987` (round-1). Since then: per-list SharedArrays, `'other'` error class, 5 min setup timeout and the account cap. None changes the request pattern at 120 VUs. README:77 discloses this.
- **Stress ran on `e65b987` and registered 450 accounts** (one per VU; 114 s setup in `timeline.json`). The current `lib/setup.js:99` / `profiles.js:23` cap the pool at 300, so 150 VUs now share accounts. The scenario file differs only in comments, but the lib does not. README:77 says "round-1 scripts" without naming this difference.

## 3. Score 2: coverage (18 items)

1 = done, results committed, explained in the README. Evidence paths are under `results/`.

| # | Item | Pts | Evidence / what is missing |
|---|---|---|---|
| 1 | Smoke | 1 | `smoke/20261129T130209Z`, `…T130329Z`, `…T130452Z` (3 runs, 77 requests each, all pass); README:14, 81 |
| 2 | Average load | 1 | `average/20261129T124025Z` (steady p95 8.8 ms, 96.1 req/s); README:15, 83 |
| 3 | Stress | 1 | `stress/20261129T104121Z` (356 req/s stressed, p95 59.0 ms, 0 errors); README:16, 84, 111 |
| 4 | Breakpoint | 1 | `breakpoint/20261129T131723Z` (`timeline.json` `first_read_slo_breach`: 395 s, 1,022 reads/s, 302 ms); README:18, 87, 113 |
| 5 | Spike | 0.5 | `spike/20261129T132925Z` exists and is explained, but README:85 states a MariaDB figure at the breach bucket that the timeline contradicts (M1). |
| 6 | Soak | 1 | `soak/20261129T110117Z` (25 min, early/middle/late 9.1/11.5/9.2 ms in `timeline.json`); README:19, 86 |
| 7 | Anonymous browse | 1 | `browse` journey in every shopper run; `GET /products`, `?filter`, `/categories/tree`, `/brands` rows in `average/…124025Z/summary.md`; README:28, 93-96 |
| 8 | Search | 1 | `GET /products/search` row (8.4 ms avg, 47.1 ms stress); README:97 |
| 9 | Product detail + related | 1 | `GET /products/{id}` and `/related` rows; README:98-99 |
| 10 | Cart | 1 | `POST /carts`, `POST /carts/{id}` rows; the check "the cart keeps one line" passes 1,100 of 1,100 in `average/…124025Z/summary.json`. The quantity-change and remove-line steps have no per-route latency row, and the README says so (README:102, 109). |
| 11 | Sign in + account reads | 1 | `POST /users/login`, `GET /users/me` rows; account checks 133/133 and 711/711 in `summary.json`; README:103-105. Orders and favourites have no latency row (stated, README:105, 109). |
| 12 | Checkout | 1 | `POST /invoices` row (19.0 ms avg, 72.5 ms stress); "an invoice number" check 471/471; README:106 |
| 13 | Capacity | 1 | `breakpoint/…131723Z/timeline.json` plus README:113; the stress crossing at 343 req/s is in `stress/…/timeline.json` |
| 14 | First bottleneck (docker stats) | 1 | `breakpoint/…/docker-stats.csv` and `timeline.json` (API 494%, MariaDB 0%, k6 80%); README:115. The k6-versus-API caveat is stated at README:113. |
| 15 | API-09 cost | 1 | `api09/20261129T133543Z/comparison.md` (p95 5.7 vs 6.7 ms, queries 4.9 vs 86.9/s, signed-out token accepted 0 vs 58 of 61); README:117-127 |
| 16 | Cache effect | 1 | `cache/…135930Z-…-1` to `-3`, `repeatability/cache-20261129T135928Z`; `max-age=120` and ETag checks pass in all three `summary.json`; 304 revalidation timed; README:129. Unverifiable details: M4. |
| 17 | Recovery | 1 | After the spike: `spike/…/timeline.json` (`recovered` p95 8.8 ms). After the breakpoint: `recovery/20261129T132420Z` (p95 6.0 ms, started at the breakpoint's tail, load 11.04). README:18, 85, 87 |
| 18 | Repeatability | 1 | `repeatability/average-20261129T115707Z/repeatability.md` (3 runs, CV 1.7%, range 8.6-8.9 ms); README:131 |
| | **Total** | **17.5 / 18** | 97.22% / 10 = **9.72** |

Kept-out items (one sentence each in README:152-159): the seven reports (155), admin catalogue writes except the API-09 writer (156), failed sign-ins (157), TOTP and PDF endpoints (158). All four present with a reason.

## 4. README and comment vs committed results: mismatches

| # | Where | Claim | Committed files |
|---|---|---|---|
| M1 | README:85 (spike row) | at the first 5-second bucket over 100 ms (140 s): "API at 465% CPU, MariaDB 26%" | `spike/…/timeline.json` `first_read_slo_breach`: `db_cpu_pct` is 17.2. 26% (25.6) is the run's MariaDB peak (README:115 uses it correctly). |
| M2 | README:111 | "up to 20 sign-ins in calm buckets too (mean 8.8)" | `stress/…/timeline.csv`: the highest calm bucket has 23 sign-ins; the mean is 7.7 (all non-burst buckets) or 9.1 (ramp-up + stressed only), not 8.8. The burst-bucket mean 12.8 and range 6-20 are right. |
| M3 | README:142 | "our own heavy runs' peaks (9.1-12.6)" | The committed `peak_host_load1` values: stress 11.25, breakpoint 11.56, spike 10.6, soak 6.55, recovery 11.2. Nothing reaches 12.6 and nothing is 9.1. |
| M4 | README:129 | "cold slower than warm for 144 of 145 keys, 145 of 145 and 144 of 145"; "the API builds the full response before comparing ETags" | The counts are only a `console.log` (`cache.js:100`); no log is committed. `summary.json` proves only that the 80% check passed. The ETag explanation is an inference: no committed measurement separates server time from payload. |
| M5 | README:8 vs README:115 | "MariaDB 0-1% CPU" vs "peak 1.5%" | `breakpoint/…/timeline.json` `peak_cpu_pct.db` = 1.5. |
| M6 | `stress.js:3` | "API container at ~300% CPU" | 299.9% is the breach bucket; the peak is 486% (README:115 says 486). |
| M7 | `stress.js:14`, `profiles.js:58` | "single 5-second buckets at 204-413 ms" | Buckets are 177 / 358 / 214 / 415 ms (README:111 says so), so the comment range is wrong at both ends. |
| M8 | `cache.js:22-25` | "cold 6.8 ms, warm 4.7 ms" | Committed: cold 6.4-6.6, warm 4.5-4.6 ms. |
| M9 | `breakpoint.js:17` | "a staircase to maxRate" | `ramping-arrival-rate` ramps linearly between targets (README:18 "+50 every 20 s" is true of the slope). |
| M10 | `regression.js:5` | "no CI run exists" | README:71 and commit `f9e2fbd` describe regression runs on main. Unverifiable offline; one of the two is stale. |
| M11 | `results/repeatability/cache-20261129T135928Z/repeatability.md` | host-load column "4.08 / 0" (peak 0) | Peak load is absent for these short runs and is printed as 0, which reads as a measurement. |
| M12 | README:77 | stress came from "the round-1 scripts" | True, but the lib then registered 450 accounts and now registers 300 (section 2, provenance). |
| M13 | README:129 / M-info | "a browser or CDN skips the request for two minutes" | HTTP semantics, not measured here. k6 has no HTTP cache, which README:129 says. Stated as fact, not shown. |

Verified correct (spot-checked against files): smoke 29-31 ms / 88-91 ms and load 2.7-4.1; regression 23 req/s, 15.8 ms, load 9.3 start / 9.0 peak; average, stress, soak and breakpoint tables (p95, p99, req/s, drop count 529, VUs 200→603, bucket series 79.5 / 24 / 33 / 41 / 302 / 461 / 572 ms); API-09 table; average repeat statistics; cache medians and 1.42-1.43x; round-0 history (`3632fea` timeline: 363.8 req/s, 371.3 ms, peak load 16.61; invalid average run: load 65.84, p95 465.3 ms).
Note: the stress p99 is 236.5 ms in `timeline.json` (README:84) and 234.7 ms in `summary.md`; both are committed, from different bucketing. Not counted as a mismatch.

## 5. Prioritised fix list (smallest effective change first)

| # | Fix | Rubric item | New load runs? |
|---|---|---|---|
| 1 | Correct README:85 (breach bucket MariaDB 17%, peak 26%), README:111 (calm-bucket sign-ins: max 23, mean per a stated definition), README:142 (peaks 6.6-11.6), README:8 (MariaDB "peak 1.5%"). Restores the spike item to 1 (+0.05 on Score 2). | Score 2, honesty | No |
| 2 | Harden the guard in `lib/config.js:12`: reject any `@` in `BASE_URL` (or compare against `new URL`-style parsing) so `http://127.0.0.1:80@example.com` throws. Removes S2 from all 10 scripts (+0.5 on Score 1). | warning (host guard) | No (a `k6 inspect` and a one-line negative check) |
| 3 | Name the journey literals: constants or `data/` entries for `page=1/2` and quantities (`lib/journeys.js:16,23,41,65-72`). Removes S1 from 6 scripts (about +0.3 on the mean). | warning (magic numbers, inline data) | No (same values, same requests) |
| 4 | Fix the comments: `stress.js:3,14` and `profiles.js:58` (M6, M7), `cache.js:22-25` (M8), `breakpoint.js:17` (call it a linear ramp), `regression.js:5` (M10). | info | No |
| 5 | Name the `- 1` in `cache-flush.js:69` (for example `WRITE_TOLERANCE`). | warning (magic number) | No |
| 6 | Commit the cache verdict counts: write them as k6 metrics or a `handleSummary` field (or save the run's stdout), or drop the counts from README:129. Soften or remove the "builds the full response before comparing ETags" explanation, or back it with a query-counter sample taken during the revalidated pass. | Score 2, honesty | Only if backed by new evidence (a cache rerun is about 1 minute each) |
| 7 | Make `repeatability.md` print a missing peak load as "n/a" instead of 0 (M11). | Score 2, honesty | No |
| 8 | State in README:77 that stress ran with 450 accounts and the lib now uses 300, or rerun stress on the current scripts. | Score 1 provenance, Score 2 honesty | Optional: stress (about 12 min plus a 2 min setup) |
| 9 | Give the spike a steady average-load hold before the surge (for example `warm-up` 1 min ramp, then 1 min `baseline` at 120) and judge `baseline` on that. | warning (scenario matches stated type, warm-up) | Yes: spike (about 8 min) |
| 10 | Calibrate `CI_SLACK` from a real CI run so the regression gate is within a few multiples of the CI p95, not 19x; update `regression.js:3-6`. | warning (scenario matches stated type) | Needs CI run data, no local load |
| 11 | Add a note or guard to `recovery.js` that it is only meaningful after the breakpoint (for example read the previous run's exit code in `scripts/breakpoint.sh` and record it in `meta.json`). | info | No |
