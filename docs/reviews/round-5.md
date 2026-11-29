# Round 5 review (independent, rubric: docs/reviews/RUBRIC.md, applied literally)

Reviewed commit: efaaed2 (HEAD, main). Read-only: no k6 run, no requests to 127.0.0.1:8093. Checks run: `eslint . --max-warnings=0` (clean), `npm run test:guard` (29 of 29 pass), `actionlint` (clean), `k6 inspect` on all 10 scenarios (all parse).

## 1. Scores

| Score | Value |
|---|---|
| **Score 1: script quality (mean of 10 scripts)** | **9.60** |
| **Score 2: coverage (18 of 18 items at 1.0 = 100%, divided by 10)** | **10.00** |

No critical item found in any script. No warning-level item found. Every deduction below is Info-level (rationale comments that disagree with the committed results). Score 1 would be 10.00 if comments that cite stale figures were not counted against the rubric's Info item "comments on why the stages and thresholds were chosen"; they are counted here because the brief asks that code comments agree with committed results.

Run provenance verified: every cited run has `meta.json` `lab_commit` d1712a4, `lab_tree_clean: true`, none flagged noisy (the two labelled history runs carry ca9b07d). `git diff d1712a4 HEAD -- scenarios lib data` shows only comment changes (lib/profiles.js:93-98, 131-134; scenarios/regression.js:6), so the runs are valid for HEAD.

## 2. Score 1: per script (with the lib/ helpers each imports)

Verified for all scripts (no deduction):
- Thresholds can fail the run: all use `sloThresholds()` or explicit limits; `scripts/run.sh:75` exits with k6's code; the committed breakpoint run did fail two thresholds (read p95, dropped_iterations) with exit 99, so failure is demonstrated. The `max>=0` / `count>=0` entries in lib/options.js:34-35 only keep sub-metrics alive and sit beside real limits.
- `check()` on every response: lib/http.js:86 (status check plus named extra checks, tagged).
- `sleep()` only in lib/think.js:8, uniform random 1-3 s (lib/config.js:36). No fixed sleeps anywhere.
- BASE_URL: lib/config.js:11 (`__ENV.BASE_URL`, default 127.0.0.1:8093); strict guard lib/guard.js:9-25, applied at init lib/config.js:16-18, tested by tests/guard.test.mjs (23 refused and 4 allowed cases, userinfo, look-alike, path, scheme, IPv6, backslash), run in CI (ci.yml:47).
- Module state is per VU: lib/http.js:19, lib/session.js:26-27, lib/api09.js:35 (all `let` caches are per-VU runtime; accounts are one per VU, lib/session.js:34; the shared data is SharedArray, lib/data.js:7-14).
- Names and tags: `name` on every request; the `url` tag collapses to the name (checked in `results/average/20261129T150027Z/metrics.json.gz`: 22 distinct `url` values, all route templates). Errors classified by status: lib/http.js:23-32, 89.
- `group()` around all six journeys (lib/journeys.js:22, 40, 54, 68, 95, 107). Test data in SharedArrays (lib/data.js). Named constants (lib/profiles.js, lib/config.js). Per-VU sign-in reused 4 min (lib/session.js:32). `handleSummary` in every scenario (lib/summary.js:44). No script over 150 lines (largest: scenarios/cache.js, 126). Type fit checked against lib/profiles.js and the committed runs (see notes below the table).

| Script | Score | Deductions (file:line, rubric item) |
|---|---|---|
| scenarios/smoke.js | **9.75** | lib/config.js:21-22 (Info, rationale comment): "sign-in 74-94 ms across the committed runs" but the committed sign-in p95 is 63.1 (stress), 72.6 (average), 76.4 (regression), 87.6-92.6 (smoke); and "read limit is ~11x" while README.md:35 says about 12x (100/8.4); write and checkout "27x" vs README 28x and 29x. -0.25 (shared by every script, applied once each). |
| scenarios/average.js | **9.50** | lib/config.js:21-22 as above (-0.25). lib/profiles.js:42-43 (Info): "read p95 8.8 ms over three clean runs"; the committed three clean runs are 8.3-8.6, mean 8.4 (`results/repeatability/average-20261129T161114Z/repeatability.md`). -0.25. |
| scenarios/stress.js | **9.75** | lib/config.js:21-22 (-0.25). Type fit OK: 450 shoppers is 3.75x the 120-shopper average load, held 4 min; the committed run did not bend (read p95 8.9 ms), which the README says plainly. Not a deduction: the rubric asks that the scenario pass the expected load, and it does. |
| scenarios/spike.js | **9.50** | lib/config.js:21-22 (-0.25). scenarios/spike.js:15-16 (Info): "733 measured over the run, ramps included"; the committed run measured 731.3 req/s in the spike phase only (`results/spike/20261129T151550Z/timeline.json`; over the whole run it is 202/s). -0.25. |
| scenarios/soak.js | **9.25** | lib/config.js:21-22 (-0.25). scenarios/soak.js:13-14 (Info): "soak early/middle/late 9.1 / 11.5 / 9.2 ms, average load 8.8 ms"; committed: 8.4 / 8.7 / 8.7 and 8.4. soak.js:13 "~3x" vs README.md:19 "about 3.5x" (30/8.5). -0.5. |
| scenarios/breakpoint.js | **9.75** | lib/config.js:21-22 (-0.25). Type fit OK: open-model ramp 100 to 1600/s, abort on p95 and errors; the committed run stopped on latency at ~1,113/s. |
| scenarios/recovery.js | **9.75** | lib/config.js:21-22 (-0.25). Type fit OK: refuses to run without `AFTER_OVERLOAD=1` (recovery.js:39), which scripts/breakpoint.sh:50-56 sets only after a read-p95 stop. |
| scenarios/cache-flush.js | **9.75** | lib/config.js:21-22 (-0.25). The with-writes pin (`product_writes`, `revoked_token_accepted`, cache-flush.js:66-72) makes the exit code meaningful. |
| scenarios/cache.js | **9.25** | lib/config.js:21-22 (-0.25). scenarios/cache.js:23-25 (Info): "cold medians 6.2-6.4 ms, warm 4.4-4.6 ms over three runs"; committed (`summary.json` `cache_median_*_ms`): cold 6.363 / 6.322 / 6.478, warm 4.448 / 4.520 / 4.472 (README.md range 6.3-6.5 and 4.4-4.5). -0.5. |
| scenarios/regression.js | **9.75** | lib/config.js:21-22 (-0.25). lib/profiles.js:131 cites "15.2-15.5 ms"; only the 15.2 run is committed (the 15.5 run was replaced). Not deducted separately (the comment is labelled as a range of earlier runs). |
| **Mean** | **9.60** | |

Notes the author should know, none deducted: (a) stress and average limits are about 11x the measured p95, so the SLO thresholds in those scenarios cannot realistically fail at the tested load (README.md:35 and :114 say so); the breakpoint is where failure is shown. (b) The guard accepts any port on 127.0.0.1 or localhost, not only 8093 (lib/guard.js:12-19, config.js:9); not a rubric item. (c) The guard's `OWN_HOSTS` is mirrored by hand in tests/guard.test.mjs:8 (not imported from config.js), so the test cannot notice drift in config.js.

## 3. Score 2: the 18 catalogue items

All 18 are run, committed under results/, and explained in README.md. Score: 18 x 1.0 / 18 = 100%, so 10.00.

| # | Item | Pts | Evidence (results/ path) | README |
|---|---|---|---|---|
| 1 | Smoke | 1 | results/smoke/20261129T145340Z, T145459Z, T145617Z (summary.md/json, meta.json, report.html, timeline) | table README.md:14, 85 |
| 2 | Average load | 1 | results/average/20261129T150027Z (steady phase 96.4 req/s, read p95 8.4 ms) | :15, "Results" table |
| 3 | Stress | 1 | results/stress/20261129T150714Z (358.5 req/s held, read p95 8.9 ms) | :16, "Stress, honestly" |
| 4 | Breakpoint | 1 | results/breakpoint/20261129T154852Z (timeline.json `first_read_slo_breach` t=415 s, 1,113/s, 158 ms; docker-stats.csv) | :20, "Capacity" |
| 5 | Spike | 1 | results/spike/20261129T151550Z (spike 731.3 req/s, p95 85.7 ms; recovered 8.5 ms) | :17, spike row |
| 6 | Soak | 1 | results/soak/20261129T152301Z (8.4 / 8.7 / 8.7 ms; API memory 56.3-68.9 MiB in docker-stats.csv, README says 56-69) | :19, soak row |
| 7 | Anonymous browse | 1 | per-route rows GET /products, /products?filter, /categories/tree, /brands in the average and stress summary.md | journeys table, "Journeys under load" |
| 8 | Search | 1 | GET /products/search rows, same summaries | same |
| 9 | Product detail + related | 1 | GET /products/{id}, /{id}/related rows | same |
| 10 | Cart | 1 | POST /carts, POST /carts/{id}, PUT quantity, DELETE line, GET /carts/{id} rows | same |
| 11 | Sign in + account | 1 | POST /users/login, GET /users/me, /invoices, /favorites rows | same |
| 12 | Checkout | 1 | POST /invoices, GET /invoices/{id} rows (p95 18.3 / 16.4 ms) | same |
| 13 | Capacity | 1 | timeline.json/csv of the breakpoint run | "Capacity" |
| 14 | First bottleneck (docker stats) | 1 | results/breakpoint/20261129T154852Z/docker-stats.csv + timeline.json (API 491.8%, MariaDB 0%, web 22.1%, k6 65.6% at the breach bucket) | "The first bottleneck is the API's worker pool" |
| 15 | API-09 cost | 1 | results/api09/20261129T155842Z/comparison.md + the two results/cache-flush/* runs (14.30x queries, 57 of 61, p95 +17%) | "The API-09 cost" |
| 16 | Cache effect (cold/warm, max_age=120) | 1 | results/cache/20261129T161057Z-…-1 to -3 (summary.json cache_* metrics, 144/145/145 keys; Cache-Control and ETag checks pass) + results/repeatability/cache-20261129T161055Z | "The cache effect" (max-age=120 behaviour and its limit stated) |
| 17 | Recovery (after spike and after breakpoint) | 1 | spike `recovered` phase (8.5 ms) and results/recovery/20261129T155609Z (6.1 ms, started at host load 8.17) | spike and breakpoint rows |
| 18 | Repeatability (3x with variance) | 1 | results/repeatability/average-20261129T161114Z (mean 8.4, SD 0.2, CV 1.8%) and the cache set (CV 1.6%) | "Repeatability" |

Kept-out items, one sentence each in README.md ("What I chose not to cover, and why"): the seven reports (throttled at 60 per minute), admin catalogue writes apart from the API-09 writer (each flushes the cache), failed sign-ins (423 lockout), TOTP and invoice PDFs (no meaningful load path). All four present. (The README also gives a reason for the `sprint5-performance` build and for endpoint coverage; extra, not required.)

## 4. README and comment vs committed-results mismatches

README numbers were checked against summary.md/json, timeline.json/csv, meta.json, docker-stats.csv, comparison.md and repeatability.md; all of these matched: smoke, average, stress, spike, soak, breakpoint and recovery verdict rows; the bucket-level claims (355 s 33 ms; 385 s 155.6 ms with 5 to 127 VUs; 415 s 158 ms; stress highest bucket 18.1 ms at 380 s, 28.7 ms warm-up at 25 s, 30.8 ms teardown at 505 s, sign-ins 0-19 mean 7.6; spike buckets 190/195/205 s at 106/174/111 ms); dropped iterations 204 and VUs 200 to 340; host-load figures; API-09 table; repeatability and cache numbers. No README number contradicts a committed file. Remaining items:

| Where | Says | Committed files say | Type |
|---|---|---|---|
| lib/config.js:21-22 | sign-in "74-94 ms across the committed runs" | p95 63.1 to 92.6 ms | comment |
| lib/config.js:22 vs README.md:35 | read limit "~11x" the steady p95 (also "~27x" for write and checkout) | README says ~12x, 28x, 29x (100/8.4, 300/10.8, 500/17.3) | comment vs README disagree |
| lib/profiles.js:42-43 | "read p95 8.8 ms over three clean runs" | 8.3-8.6, mean 8.4 | comment |
| lib/profiles.js:36-37 | "(results/ at 8740a51)", 359.3 req/s at stress, 96.1 at average | 8740a51 results were replaced; the committed stress run is 358.5, average 96.4 (96.1 is repeat run 1) | comment cites uncommitted run |
| lib/profiles.js:15-18, lib/setup.js:49-51 | "200 took 11.4 s (measured)" | no committed run registers 200 accounts (average setup: 120 accounts, 7 s; spike 1,000, 65 s) | figure not in committed files |
| lib/profiles.js:39 | sign-ins "~86-94 ms" | smoke only; average/stress/soak sign-in p95 63-73 ms | comment |
| scenarios/soak.js:13-14 | 9.1 / 11.5 / 9.2 ms, average 8.8 ms, "~3x" | 8.4 / 8.7 / 8.7, 8.4; README.md:19 says 3.5x | comment |
| scenarios/spike.js:15-16 | "733 measured over the run, ramps included" | 731.3 in the spike phase only | comment |
| scenarios/cache.js:23-25 | cold 6.2-6.4, warm 4.4-4.6 ms | cold 6.3-6.5, warm 4.4-4.5 ms (README.md "The cache effect" is right) | comment |
| scenarios/stress.js:14-17, lib/profiles.js:51-55 | round 3: 9.2 ms, API 186%; round 1: 59 ms, 177-415 ms buckets | neither run is committed (README.md:114 gives the git refs c45f1e4 and 8740a51; the comments give none) | history, unreferenced |
| lib/profiles.js:92-98 | first run "p95 6-9 ms ... 65 ms in the last full bucket, API 481-493%" | run replaced; README.md ("Capacity") reports 5-13 ms for the committed run | history |
| README.md "Results" breakpoint row | quotes the console line `scripts/breakpoint.sh reported "stopped by read p95 > 100 ms … and dropped iterations"` | message is printed by scripts/breakpoint.sh:34-42 but not saved in any committed file; the same fact is derivable from summary.json thresholds | evidence not committed |

## 5. Prioritised fix list (smallest effective change first)

All items are comment or text edits: none needs a new load run.

1. Info (comments on why): rewrite the figures in scenarios/soak.js:13-14 to the committed 8.4 / 8.7 / 8.7 ms and 8.4 ms, and "~3x" to "~3.5x" (README wording). Worth +0.5 on soak.
2. Info: scenarios/cache.js:23-25, cold "6.3-6.5 ms", warm "4.4-4.5 ms". Worth +0.5 on cache.
3. Info: lib/config.js:21-25, state sign-in "63-93 ms", use "~12x" (100/8.4) and "~28x / ~29x" to match README.md:35. Worth +0.25 on every script (+0.25 on the mean).
4. Info: lib/profiles.js:42-43, "8.4 ms over three clean runs"; lib/profiles.js:36-37, cite the committed runs (96.4 average, 358.5 stress) instead of 8740a51; profiles.js:39, "63-94 ms". Worth +0.25 on average.
5. Info: scenarios/spike.js:15-16, "731 req/s measured in the spike phase". Worth +0.25 on spike.
6. Honesty: where a comment keeps a figure from a replaced run (stress.js:14-17, profiles.js:51-55, 92-98), add the git ref the README uses (c45f1e4, 8740a51), or drop the figure. For the "200 accounts in 11.4 s" claim (profiles.js:15-18, setup.js:49-51), either cite the committed run it came from or restate it from the committed 120-account (7 s) and 1,000-account (65 s) setups.
7. Honesty: save the breakpoint stop reason in the run (for example write `stopped_by` into `meta.json` from scripts/breakpoint.sh) or reword the README sentence to point at the failed thresholds in `summary.md`. The latter needs no new run.
8. Optional, no score effect: import `OWN_HOSTS` into tests/guard.test.mjs from a node-loadable module so the test follows config.js, and pin the port.
