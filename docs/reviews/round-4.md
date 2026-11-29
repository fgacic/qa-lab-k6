# Round 4 review (independent; RUBRIC.md applied literally)

Reviewed at `adf962b` (main). Read-only: no k6 run, no requests, no reseed. Checks run: `eslint . --max-warnings=0` (clean), `actionlint` (clean), `k6 inspect` on all 10 scenarios (all parse), a node probe of `lib/guard.js` (43 hostile BASE_URLs), a comment-stripped `git diff <lab_commit> HEAD` per run, and every README figure re-derived from `summary.json`, `timeline.json/csv`, `meta.json`, `comparison.md` and `repeatability.md`.

## 1. Scores

| | Score |
|---|---|
| **Score 1: script quality (mean of 10 scripts)** | **9.09** |
| **Score 2: coverage (17.5 / 18 = 97.22%)** | **9.72** |

No script has a critical finding, so the "any critical, at most 6" cap applies to none. The guard could not be broken (section 2a).

## 2. Score 1: per script

Verified rather than assumed:
- **Thresholds can fail the run.** `lib/options.js:40-52` builds them; the failures are demonstrated in the committed runs (breakpoint `read p95<100` and `dropped_iterations` show **FAIL** in `results/breakpoint/20261129T131723Z/summary.md`). `max>=0` / `count>=0` thresholds are keep-alive rows only (`options.js:8-9`), and every script also has real limits.
- **`sleep()`** appears only in `lib/think.js:7`, randomised 1-3 s (`config.js:33`). No fixed sleep anywhere.
- **BASE_URL** is env-driven (`config.js:10`). The only request call is `lib/http.js:56`; no absolute URL elsewhere in `lib/` or `scenarios/`.
- **Module state is per VU:** `http.js:19`, `session.js:26-27`, `api09.js:35`. Per-VU token reuse with 4 min renewal (`session.js:30-40`), no per-iteration sign-in.
- **Names and tags:** every request has a `name` template and a `kind`. The committed `metrics.json.gz` (local, gitignored) shows `url` collapsed to the name (22 distinct values), so no cardinality blow-up.
- **Errors by status:** `http.js:23-32` classifies; `http_errors{class}` is thresholded for display in `options.js:24-27`.
- **Phase tags are applied to custom metrics:** `unexpected_status{phase:steady}` appears in `results/average/20261129T124025Z/summary.json`.

### 2a. Guard attack (`lib/guard.js`, run with node, output in the job tmp dir only)

Refused: userinfo (`127.0.0.1@evil.com`, `127.0.0.1:80@evil.com`), `#@`, `?@`, backslash forms (`evil.com\@127.0.0.1`, `127.0.0.1\.evil.com`), look-alikes (`127.0.0.1.evil.com`, `localhost.evil.com`, `web.internal`), trailing dot, fullwidth and ideographic-dot hosts, tab/newline injection, a second colon, a non-digit port, IPv6, `127.1`, `0.0.0.0`, other schemes, scheme-less. Accepted: the three own hosts, with or without a trailing slash, upper case, `http://localhost:` (empty port, harmless). Residual, not a critical: `web` (`config.js:8`) is a bare name, so outside the compose network a resolver search domain could map it elsewhere. The README says nothing about that, and no guard test is committed (`tests/` is empty although commit 5096d70 says "tested").

### 2b. Table

| Script | Score | Deductions (file:line, rubric item) |
|---|---|---|
| smoke | **9.5** | -0.3 info: the SLO gates are 11-28x the measured p95 (`config.js:23-30`: read 100 vs 8.8 ms, write 300 vs 11.2, checkout 500 vs 18); they can fail but only on a >10x regression. -0.2 info: `options.js:9-22` ROUTES omits `PUT /carts/{id}/product/quantity`, `DELETE /carts/{id}/product/{id}`, `GET /carts/{id}`, `GET /invoices`, `GET /favorites`, `GET /invoices/{id}`, `GET /users/logout`, so the summary cannot show them (README:109 admits it). |
| average | **9.3** | -0.3 loose gates (as above). -0.2 ROUTES (`options.js:9-22`). -0.2 warning-light: only the `steady` phase is judged (`average.js:17`), so errors in ramp-up/ramp-down are not gated. |
| stress | **8.5** | -0.7 warning, scenario vs type: `profiles.js:61-67` plus `stress.js:18,24` give a 300 ms read limit (32x the measured 9.2 ms) at 450 shoppers where the API sits at 186% CPU (committed `timeline.json`), a third of the ceiling; the run cannot bend, so it answers no stress question (README:16, 111 say so honestly; the breakpoint carries the question). -0.3 warning, possible shared-state skew: 450 VUs share 300 accounts (`profiles.js:23`, `session.js:34`); the earlier 450-account run had API 486% at the same req/s (README:111), a 2.6x CPU gap the README says was not isolated. -0.3 loose gates. -0.2 ROUTES. |
| spike | **9.0** | -0.3 warning: 1000 VUs share 300 accounts (`profiles.js:23`, `session.js:34`; ~3.3 VUs per account, shared invoice lists). -0.3 loose gates (`spike.js:30-31`: baseline limit 100 vs 8.1 ms). -0.2 ROUTES. -0.2 info: errors in `ramp-up`, `drop`, `settling` are not gated (`spike.js:26-33`). |
| soak | **8.6** | -0.7 warning, scenario vs claim: `soak.js:2-3` and `profiles.js:86-87` say a slow drift fails the run, but early/middle/late are each held only to the absolute SLO (`soak.js:18-20`); read p95 could rise 9 to 90 ms and still pass. Drift is only shown, not judged. -0.3 loose gates. -0.2 ROUTES. -0.2 info: 25 minutes is a short soak (five token lifetimes, stated). |
| breakpoint | **9.2** | -0.3 info: `perRoute()` (`options.js:25-28`) plus `summary.js:18-25` print 0.0 ms rows for routes this read-only script never sends (`GET /brands`, `/users/me`, `POST /carts`, `/invoices`, `/login` in `results/breakpoint/20261129T131723Z/summary.md`), which reads like measured zeros. -0.3 warning: generator vs API not separable in-script (k6 at 80-89% of a core, VUs grew 200 to 603, 529 dropped; README:113 admits it). -0.2 info: the capacity figure exists only in `scripts/timeline.mjs` output, not in a k6 threshold (`breakpoint.js:4-7`). |
| recovery | **9.2** | -0.3 same zero rows (`options.js:25-28`). -0.3 loose gate (100 vs 6.0 ms, `recovery.js:27`). -0.2 info: nothing in the script verifies the overload it recovers from (`recovery.js:1-3`); run alone it proves nothing. |
| cache-flush | **9.2** | -0.3 same zero rows. -0.3 the read SLO (`cache-flush.js:60`) is 17x the 5.7 ms baseline, so its exit code cannot show the 16% effect (the comment at :56-58 admits it; the pins at :67,69 carry the exit code). -0.2 info: unnamed `- 1` tolerance at `cache-flush.js:69`. |
| cache | **9.3** | -0.2 info: `cache.js:23-25` states cold 6.4-6.6 ms, committed runs say 6.16-6.38 (mismatch, section 4). -0.2 `cache.js:86`: `etags[path]` can be `undefined`, sending `If-None-Match: undefined` instead of failing loud. -0.3 loose: warm and revalidated limits are 100 ms vs ~5 ms (`cache.js:49-50`); the `rate==1` verdict checks (:44-48) are the real gate. |
| regression | **9.1** | -0.4 warning, no warm-up: `regression.js:20-27` judges the whole 2 minutes (no `phase`) on a freshly reseeded stack with cold cache and 5 VUs signing in at t=0. -0.3 warning: limits are provisional and never calibrated on the target runner (`profiles.js:137-139`; no CI run exists), so the gate is unproven where it matters. -0.2 ROUTES. |
| **Mean** | **9.09** | |

Rubric items checked and clean everywhere: `check()` on every response (`http.js:58`), `group()` around every journey (`journeys.js`), test data in `SharedArray` (`data.js:9-14`), named constants (`profiles.js`), setup/teardown present where data is created, no script over 150 lines (largest `cache.js`, 117), summaries written (`summary.js`).

### 2c. Which runs were produced by the current scripts

Method: each scenario plus every lib file it imports, comments and blank lines stripped, compared between `meta.json lab_commit` and HEAD.

| Runs | lab_commit | Difference to HEAD |
|---|---|---|
| smoke x3, regression, stress, spike, cache x3 | `5096d70` | **comments only** (counts as produced by the current scripts) |
| breakpoint `…131723Z`, recovery `…132420Z`, cache-flush x2 (API-09) | `56cf084` | more than comments: `lib/guard.js` new and `config.js` uses it, `options.js` gains a `limits` parameter, `summary.js` gains evidence rows, `profiles.js` gains SPIKE baseline and REGRESSION_LIMITS. `BREAKPOINT`, `RECOVERY`, `API09` and `reads.js` are unchanged, so the scenarios behave the same. |
| average `…124025Z`, repeat x3 `…115709Z/122415Z/123156Z` | `2d12e33` | more than comments: SETUP/TEARDOWN 3m to 5m, `ACCOUNT_POOL_CAP`/`accountsFor` (no effect at 120 VUs), `'other'` error class, `limits` param. Behaviourally equivalent at 120 VUs. |
| soak `…110117Z` | `de8489c` | as above, plus `data.js` single SharedArray to one per list and named journey constants. Behaviourally equivalent. |
| `results/average/20261129T015518Z-repeat-…-3`, `results/breakpoint/20261128T234303Z` | `ca9b07d` | round-0 scripts, differ throughout; kept as labelled history (README:113, 131), not cited as coverage evidence. |

README:77 discloses the commits of the first four groups.

## 3. Score 2: the 18 items

1 = done, committed, explained; 0.5 = partial. Total **17.5 / 18**.

| # | Item | Pts | Evidence |
|---|---|---|---|
| 1 | Smoke | 1 | `results/smoke/20261129T141312Z`, `…T141415Z`, `…T141535Z` (summary, meta, timeline); README:14, 81 |
| 2 | Average load | 1 | `results/average/20261129T124025Z`; README:15, 83 |
| 3 | Stress | 1 | `results/stress/20261129T141907Z` (359.3 req/s stressed, `timeline.json`); README:16, 84, 111 |
| 4 | Breakpoint | 1 | `results/breakpoint/20261129T131723Z` (`first_read_slo_breach` t=395 s, 302 ms, 1,022/s); README:18, 87, 113 |
| 5 | Spike | 1 | `results/spike/20261129T142834Z` (baseline 8.1, spike 89.6, recovered 8.7 ms); README:17, 85 |
| 6 | Soak | 1 | `results/soak/20261129T110117Z` (9.1/11.5/9.2 ms; API memory 56.5-70.7 MiB in `docker-stats.csv`); README:19, 86 |
| 7 | Anonymous browse | 1 | group `browse` checks, 0 fails in `results/average/20261129T124025Z/summary.json`; per-route rows in `summary.md`; README:28, 93-96 |
| 8 | Search | 1 | group `search`; `GET /products/search` 8.4 / 8.1 ms; README:97 |
| 9 | Product detail + related | 1 | group `product detail`; README:98-99 |
| 10 | Cart (create, add, change qty, remove) | **0.5** | Create and add are reported (README:100-101). Quantity change and remove run (committed check counts 1100/0 and 1077/0 fails in `summary.json`) but have no committed latency: not in `options.js:9-22`, README:102 shows dashes and README:109 says no number is reported. |
| 11 | Sign-in + account reads | 1 | `POST /users/login` 74.3 / 64.5 ms, `GET /users/me`; orders and favourites only as check counts (README:103-105, 109) |
| 12 | Checkout | 1 | `POST /invoices` 19.0 / 16.8 ms; read-back as check count only (README:106-107) |
| 13 | Capacity | 1 | `timeline.json` of the breakpoint; README:8, 113 |
| 14 | First bottleneck (docker stats) | 1 | `docker-stats.csv` and `timeline.json` (API 493.7%, DB 0%, k6 79.9% at the breach); README:115 |
| 15 | API-09 cost | 1 | `results/api09/20261129T133543Z/comparison.md`, `with-writes-exit-code` (0), two `results/cache-flush/*`; README:117-127 |
| 16 | Cache effect (cold/warm, max_age=120) | 1 | `results/cache/…-1..-3`, `results/repeatability/cache-20261129T143552Z`; README:129 (header checks pass 580/580; browser skip not measured, stated) |
| 17 | Recovery (after spike and breakpoint) | 1 | `results/recovery/20261129T132420Z` (6.0 ms) and the spike `recovered` phase; README:18, 85, 87 |
| 18 | Repeatability (3x, variance stated) | 1 | `results/repeatability/average-20261129T115707Z/repeatability.md` (CV 1.7%) and the cache set (CV 1.6%); README:131 |

**Kept out of the mix (one sentence each, README:155-158):** seven reports (60/min throttle) present; admin catalogue writes apart from the API-09 writer present; failed sign-ins (423 lockout) present; TOTP and PDFs present. All four are there; none counts against coverage.

Score 2 = (17.5 / 18 = 97.22%) / 10 = **9.72**.

## 4. README and comment vs committed results

| # | Where | Says | Committed files say |
|---|---|---|---|
| 1 | `README.md:35`, `:142` | each limit "about 4-10x the p95" | read 100/8.8 = 11x (`config.js:21` says ~11x); write 300/11.2 = 27x, checkout 500/18 = 28x (`results/average/20261129T124025Z/summary.md`) |
| 2 | `lib/config.js:20-21` | sign-in 86-94 ms | 74-89 ms in the three smoke runs; p95 74.3 ms average, 64.5 ms stress |
| 3 | `scenarios/cache.js:23-25` | "cold 6.4-6.6 ms" over three runs | cold medians 6.376, 6.155, 6.316 (`cache_median_cold_ms`); README:129 says 6.2-6.4, so code and README disagree |
| 4 | `lib/profiles.js:41-42,47,56` | one shopper sends 0.74 req/s; 120 shoppers "about 90 req/s" | 96.1/120 = 0.80 (average steady) and 359.3/450 = 0.80 (stress); `profiles.js:47` also says "measured 96" in the same sentence; `stress.js:1-2` carries both 330 and 356-359 |
| 5 | `scenarios/regression.js:4`, `lib/profiles.js:137,139` | laptop read p95 15.8 ms | 15.53 ms in `results/regression/20261129T141657Z`; README:22, 73, 82 say 15.5. 15.8 is from a replaced round-2 run with no committed file |
| 6 | `README.md:16` | "no bucket passed 26 ms" | 26.3 and 26.2 ms at 75 s and 80 s (`timeline.csv`); README:84 and 111 give 26.3 |
| 7 | `README.md:142` | limit 14 is "above every committed run's host-load peak" | `results/average/20261129T015518Z-…-3` committed with peak 65.84 (README:131 itself explains it) |
| 8 | `README.md:81` | "read p95 … over 55, 77 and 77 requests" | those are total `http_reqs` including setup (`summary.json`), not read counts |
| 9 | `lib/profiles.js:15-16,41-45,98-99`, `stress.js:14-16`, `spike.js:16-19` | figures from replaced runs (600 accounts in ~160 s; 1,040/s; 65 ms last bucket; 177-415 ms buckets) | not verifiable from the committed tree; they exist only in git (`8f6aeee`, `c45c492`). The two I checked there (stress 59 ms / 486%, round-0 breakpoint 363.8/s, 16.61) are correct |
| 10 | `scripts/run.sh:33-34` | `SKIP_LOAD_GUARD` is recorded as "skipped: recovery runs straight after the breakpoint" | `ci.yml` sets `SKIP_LOAD_GUARD=1` for manual heavy runs, which would be mislabelled in `meta.json` (scripts, not scored) |

Everything else I recomputed matches: headline 1,050/s and 302 ms at 1,022/s; 5-13 ms buckets (79.5 ms at 355 s); 529 dropped iterations and 603 peak VUs; API 494%/DB 0%/web 28%/k6 80-89%; stress 9.2/15.0 ms and signins 0-23 (mean 7.6); spike 733 req/s, 89.6 ms, 8.7 ms, first breach 231 ms at 200 s; soak 9.1/11.5/9.2; the journeys table to the decimal; API-09 table and 17.6x; cache medians, 144/143/143 of 145 and 4.519/4.494/4.523 ms; repeatability CV 1.7%/1.6%.

## 5. Fix list (smallest effective change first)

| # | Fix | Rubric item | New runs? |
|---|---|---|---|
| 1 | Correct comment/README mismatches 1-6: `config.js:20-21` (74-89 ms), `cache.js:23-25` (6.2-6.4 ms), `profiles.js:41-56` (0.80 req/s), `regression.js:4` and `profiles.js:137-139` (15.5 ms), `README:16` (26.3 ms), `README:35,142` (4-10x for read only; say write and checkout are ~27x), `README:142` (exclude the flagged 65.84 run) | info (comments) | No |
| 2 | Make `perRoute()` take the routes a scenario sends, or have `summary.js` skip routes with zero samples, so reads-only summaries stop printing 0.0 ms rows (`options.js:25-28`, `summary.js:18-25`) | info | No (affects future summaries only) |
| 3 | Add the missing routes to `ROUTES` (`options.js:9-22`: quantity change, remove, cart read, orders, favourites, invoice read-back, logout) | info; lifts cart to 1 and removes README:102-109 dashes | Yes, rerun average and stress (about 15 min) |
| 4 | Soak: judge drift, not only the absolute SLO. Add a late-vs-early comparison in `handleSummary`, or tighten the early/late read limits to a multiple of the measured p95, and reword `soak.js:2-3` if it stays absolute | warning | Optional; rerun soak (25 min) to show the gate works |
| 5 | Stress: either size it to bend the API (it never gets close, API 186% vs ~494% at saturation) or state in `stress.js` that the gate is a "does not fail" check and keep the answer in the breakpoint | warning | Yes if resized |
| 6 | Regression: add a short unjudged warm-up phase with a `phase` tag and judge `steady` only (`regression.js:20-27`); recalibrate the 75 ms limit after the first CI run | warning | Yes (2 min local), CI run for calibration (needs a push, which needs owner approval) |
| 7 | Isolate the account-pool confound: one stress run with `ACCOUNT_POOL_CAP` raised to 450 (or one account per VU), compare API CPU with the 186% run | warning (shared state) | Yes (about 10 min) |
| 8 | Recovery: log or check in `handleSummary` that the preceding breakpoint breached, or rename the claim to "settles after the breakpoint script" | info | No |
| 9 | Tighten the loose gates (stress 300 ms, spike 500 ms, cache-flush read 100 ms) or add a relative gate against `baseline`/`measure` | info | Only to show they still pass |
| 10 | Commit a node test for `lib/guard.js` (the 43 cases above), drop or document `web` in `OWN_HOSTS`, name the `- 1` at `cache-flush.js:69`, guard `etags[path]` at `cache.js:86` | info | No |
