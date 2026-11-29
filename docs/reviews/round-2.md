# Round 2 review (independent, rubric: docs/reviews/RUBRIC.md, commit 8740a51)

## 1. Scores

- **Score 1 (script quality): 8.00 / 10**
- **Score 2 (coverage): 8.89 / 10** (16 of 18 = 88.89%)

Read-only review. Nothing was run against the stack. Checks performed: `eslint . --max-warnings=0` clean, `k6 inspect` parses all 10 scenarios, `actionlint` clean, every number in README.md compared with `results/*/*/summary.md`, `timeline.json`, `meta.json`, `results/api09/*/comparison.md`, `results/repeatability/*/repeatability.md`. `git diff e65b987 8740a51 -- scenarios lib` is empty, so the committed runs were produced by the scripts under review.

No critical item was found in any script. Verified: every scenario has real thresholds that fail the run (the `max>=0` / `count>=0` ones in `lib/options.js:26-27` are intentional keep-alives, the rest are limits); `check()` on every response in `lib/http.js:58`; `sleep()` only in `lib/think.js:7` (randomised 1-3 s); `BASE_URL` env-driven with a own-host guard (`lib/config.js:8-15`, refuses `127.0.0.1@evil`, `localhost.evil.com`); module state per VU (`lib/session.js:26-27`, `lib/http.js:19`, `lib/api09.js:35`); one account per VU by `exec.vu.idInTest` (`lib/session.js:34`; in regression the 5 shop VUs get ids 11-15, distinct mod 5); every request named and tagged; errors classified by status (`lib/http.js:23-32,61`); `handleSummary` in all ten.

Baseline for a clean script is 9: two small library infos apply to every script and are not repeated below. (a) `lib/data.js:5-6` wraps one parsed object in a SharedArray, so each VU deserialises its own copy and nothing is shared (info). (b) `lib/options.js:24` lists the error classes without `other`, which `lib/http.js:31` can return, so an unexpected 2xx never gets a summary row (info).

## 2. Per-script table

| Script | Score | Deductions (file:line, rubric item) |
|---|---|---|
| smoke | 9 | baseline infos only. |
| average | 9 | baseline infos only. Ramp, steady-only judging, per-VU token all correct. |
| soak | 9 | baseline infos only. Early/middle/late each held to the SLO; 25 min exceeds the 4 min token reuse (`lib/config.js:23`), so renewal is exercised. |
| stress | 8 | -1 warning/info: the rationale comments contradict the committed results. `scenarios/stress.js:2-3` "just under the measured 364/s ceiling" cites a run that is no longer committed; the committed breakpoint never broke at reads (`results/breakpoint/20261129T112730Z/timeline.json` `first_read_slo_breach: null`, ~1,040/s). `stress.js:14-15` "the spike, at ~432 req/s, measured 138 ms": the committed spike measured 15.7 ms at 443 req/s. The scenario itself does approach the mix's limit: `results/stress/20261129T104121Z/timeline.json` `first_read_slo_breach` at 390 s, 343 req/s, read p95 213.9 ms, API at 300% CPU. |
| spike | 7 | -1 warning, scenario does not match its type: `spike.js:14-16` and `lib/profiles.js:56-57` say it goes "past the measured ceiling", but committed spike peaked at 443 req/s, read p95 15.7 ms, API 306% CPU, `first_read_slo_breach: null`; the breakpoint ceiling is ~1,040/s. Nothing degraded, so the "recovered" threshold (`spike.js:25`) is met trivially. -1 warning: `spike.js:16,28` SPIKE_SLACK 20 (2,000 ms limit) was sized from a stale 138 ms figure; against a measured 15.7 ms it can no longer fail in practice. |
| breakpoint | 6 | -1 warning, does not find the ceiling by its stated condition: `breakpoint.js:29-30` p95 and error thresholds never fired; the run aborted on `dropped_iterations` (`breakpoint.js:33`): 28 dropped at 1,040/s, `summary.json` `vus_max` 75 of `maxVUs` 1000, p95 65 ms in the last bucket. -1 warning: `profiles.js:21,87` / `breakpoint.js:15` `preAllocatedVUs` 50 is below what 1,040/s needs, so k6 was still allocating VUs when it dropped iterations; the abort measures the harness, and the README itself says it cannot tell API from k6 (README:89). -1 warning/info: comments are wrong: `breakpoint.js:5-6` says the capacity figure is the first bucket where p95 crossed the SLO twice (it is `null`); `breakpoint.js:46-49` summary note names p95 and errors but not the dropped-iterations condition that fired. |
| recovery | 8 | -1 warning, test type vs results: `recovery.js:1-2` asks whether the shop "comes back once the overload stops", but the breakpoint before it never exceeded 65 ms p95 (`results/breakpoint/20261129T112730Z`), so recovery at 90/s (p95 6.8 ms) had nothing to recover from. |
| cache | 8 | -1 warning: `cache.js:44-46,82` the cold pass is assumed cold (setup reads a different list key) but never asserted; one iteration, one sample per URL, one run, so the 1.45x speed-up (`results/cache/20261129T115702Z/summary.md`: 6.8 vs 4.7 ms) has no repeat or spread. `cache.js:22-23` says "1.3-1.4x"; the committed run is 1.45x. |
| cache-flush | 8 | -1 warning: `cache-flush.js:55-59,56-57` the read SLO (100 ms) is 14x above the measured 6.9 ms, so the with-writes exit code (`results/api09/20261129T114347Z/with-writes-exit-code` = 0) carries no information although the comment calls it "part of its result"; the effect is only visible in `scripts/compare-api09.mjs`, and only one pair of runs exists. |
| regression | 8 | -1 warning: `regression.js:22`, `lib/profiles.js:115` CI_SLACK 3 gives a 300 ms read limit against a measured 15.8 ms (`results/regression/20261129T093558Z`): a 10x slowdown passes, which does not match "catches a change making the API clearly slower" (`regression.js:1`). |

**Average = (9+9+9+8+7+6+8+8+8+8) / 10 = 8.00**

## 3. Coverage table (18 items)

| # | Item | Score | Evidence | Missing under 1 |
|---|---|---|---|---|
| 1 | Smoke | 1 | `results/smoke/*` x4 (summary.md, meta, timeline); README:14, 81 | |
| 2 | Average load | 1 | `results/average/20261129T124025Z`; README:15, 83 | |
| 3 | Stress | 1 | `results/stress/20261129T104121Z`; README:16, 84 | |
| 4 | Breakpoint | 1 | `results/breakpoint/20261129T112730Z` (+ probe `20261128T234303Z`); README:18, 87, 89 (honest that it ended on dropped iterations) | |
| 5 | Spike | 1 | `results/spike/20261129T105302Z`; README:17, 85 | |
| 6 | Soak | 1 | `results/soak/20261129T110117Z`; README:19, 86 (memory 56.5-70.7 MiB confirmed in docker-stats.csv) | |
| 7 | Anonymous browse | 1 | routes `GET /products`, `?filter`, `/categories/tree`, `/brands` in average/stress/spike/soak summary.md; README:28, 83 | |
| 8 | Search | 1 | `GET /products/search` rows in the same runs; README:29 | |
| 9 | Product detail + related | 1 | `GET /products/{id}`, `/related` rows; README:30 | |
| 10 | Cart | 0.5 | `POST /carts`, `POST /carts/{id}` rows committed (e.g. average 124025Z: 8.7 / 11.8 ms) | README gives no cart latency under load; only the journey description (README:31) and a "pass". |
| 11 | Sign in + account reads | 0.5 | `POST /users/login`, `GET /users/me` rows committed (average: 74.3 / 8.7 ms; stress: 115.6 / 46.6 ms) | README reports only the smoke sign-in (94 ms, README:81); nothing under load. |
| 12 | Checkout | 0.5 | `POST /invoices`, `kind:checkout` rows committed (average 19.0 ms; stress 72.5 ms) | README has no checkout number or comment under load. |
| 13 | Capacity | 0.5 | breakpoint + stress timelines | README:88-89 says p95 never crossed, "about 1,000 reads/s" from a dropped-iterations abort. The one real crossing, the mix at 343 req/s (stress `first_read_slo_breach`, 213.9 ms), is committed but not in the README. No load is stated at which p95 crosses its threshold. |
| 14 | First bottleneck | 1 | `timeline.json` `peak_cpu_pct` (breakpoint api 493 / db 1.9; stress api 486 / db 34), docker-stats.csv; README:91 | |
| 15 | API-09 cost | 1 | `results/api09/20261129T114347Z/comparison.md` + both cache-flush runs; README:93-103 numbers match | |
| 16 | Cache effect | 1 | `results/cache/20261129T115702Z/summary.md` (cold 6.8, warm 4.7, revalidated 4.7); README:105 | |
| 17 | Recovery | 1 | `results/recovery/20261129T114114Z` (p95 6.8 ms) + spike `recovered` phase; README:85, 87 | Literal rubric met; see script table: neither run was degraded first. |
| 18 | Repeatability | 1 | `results/repeatability/average-20261129T115707Z/repeatability.md` (3 clean runs, CV 1.7%); README:107 matches | |

Sum 16 / 18 = 88.89% -> **8.89**.

Kept-out items, one sentence of reason each in README:129-136: seven reports (line 132, throttled), admin catalogue writes (133), failed sign-ins (134), TOTP and PDFs (135). All four present. The README adds two more (every endpoint, the sprint5-performance build); harmless.

## 4. README and code-comment vs results mismatches

| Where | Says | Committed results say |
|---|---|---|
| `README.md:8` | read p95 "under 30 ms" up to ~1,040/s | last bucket at 1,040/s is 65.4 ms (`breakpoint/20261129T112730Z/timeline.csv` t=805); README:87 itself says 65 ms |
| `README.md:16` | stress is "close to the measured ceiling" | against reads (README:89) 356 req/s is a third of the ~1,000 ceiling; only against the mix (stress's own 343 req/s breach, unstated) is it close |
| `README.md:18` | breakpoint "finds the ceiling" | README:89: no p95 breach, cannot say API vs k6; stop was dropped iterations |
| `README.md:49` | heavy runs started at host load 3.1-3.9 | stress started at 3.96 (`stress/.../meta.json`) |
| `README.md:84` | stress "bends, doesn't break" | true, but `timeline.json` shows a 5 s bucket at 213.9 ms (2x the plain SLO) at 390 s; not mentioned |
| `README.md:86` | soak 9.1 / 11.5 / 9.1 ms | 9.1 / 11.5 / 9.2 (`soak/.../timeline.json`) |
| `README.md:91` | k6 "about 56% of one core" | peak 66.8% (README:89 says 55-67%) |
| `README.md:5` | "Draft for the owner to confirm" banner | still in the public README |
| `lib/profiles.js:32-33` | reads break the SLO at ~364/s, php-fpm saturated | no committed run shows it; committed breakpoint reaches 1,040/s with p95 < 30 ms until the last bucket |
| `lib/profiles.js:36-37,94` | 90/s is "a quarter", 120/s "a third" of read capacity | ~9% and ~12% of 1,040/s |
| `lib/profiles.js:45-46`, `scenarios/stress.js:2-3` | "just under the 364/s ceiling" | see stress row above |
| `lib/profiles.js:56-57`, `scenarios/spike.js:14-16` | spike goes "past the measured ceiling" | 443 req/s, p95 15.7 ms, no breach |
| `lib/profiles.js:79-81` | "~600/s those 5 workers can serve at ~8 ms each" | measured ~1,040/s at API 481-493% CPU |
| `lib/profiles.js:15-17` | registering costs ~70 ms, 600 accounts ~45 s | spike setup took 159 s, stress (450) 114 s (`timeline.json` `phases.setup.seconds`); 159 s is 88% of the 3 m `SETUP_TIMEOUT` |
| `scenarios/stress.js:14-15` | spike at ~432 req/s measured 138 ms | committed spike: 15.7 ms |
| `scenarios/breakpoint.js:5-6,46-49`, `scripts/breakpoint.sh:18` | capacity = first bucket where p95 crossed twice; "ceiling found (thresholds crossed)" | `first_read_slo_breach: null`; abort was `dropped_iterations` |
| `lib/mix.js:1` | mix used by breakpoint | `scenarios/breakpoint.js` uses `lib/reads.js` |
| `lib/config.js:17-20` | idle-machine baselines: reads 10-25 ms, sign-in ~70 ms; limits 4-10x | smoke routes reach 30.5 ms, sign-in 86-94 ms; the smoke runs were not idle (load 18-23); read limit 100 ms is 11x the 8.8 ms steady p95, writes 300 ms is 3x sign-in |
| `scenarios/cache.js:22-23` | speed-up "1.3-1.4x" | 1.45x in the committed run |

Numbers that did match: average 96.1 req/s / 8.8 ms, stress 355.7 req/s / 59.0 / 236.5 ms, spike 443.2 / 15.7 / 8.9 ms, breakpoint 28 dropped / 810 s / 6-9 ms buckets, recovery 6.8 ms, regression 22.8 req/s / 15.8 ms, API-09 table, cache 6.8 / 4.7 ms, repeatability (all figures), soak memory.

## 5. Prioritised fix list (smallest effective change first)

1. **Text only, no runs.** Add cart, sign-in, account and checkout p95 under load (average and stress `summary.md` rows) to the README results table. Rubric: Score 2 items 10-12 (+1.5 -> 9.72).
2. **Text only, no runs.** State capacity honestly: reads never crossed 100 ms up to 1,040/s; the mix crossed at 343 req/s (stress timeline, 213.9 ms, API 300% CPU); and say why the spike at 443 req/s stayed at 15.7 ms. Rubric: Score 2 item 13; removes the README:8, 16, 18, 84 mismatches.
3. **Text/comment only, no runs.** Correct every comment in section 4 (`profiles.js`, `stress.js`, `spike.js`, `breakpoint.js`, `breakpoint.sh`, `mix.js`, `config.js`, `cache.js`, README lines 5, 8, 49, 86, 91). Rubric: Score 1 info/warning on stress, spike, breakpoint.
4. **Code only, no runs.** Raise `SETUP_TIMEOUT` to 5 m (`lib/profiles.js:17`) and fix its comment; add `other` to `ERROR_CLASSES` (`lib/options.js:24`); unwrap the SharedArray or share a flat array (`lib/data.js:5-6`). Rubric: Score 1 infos (+1 on every script, up to 10 on the clean ones).
5. **Code + rerun breakpoint (then recovery, via `npm run breakpoint`).** Raise `BREAKPOINT_PREALLOCATED_VUS` to about 150 (`profiles.js:21`) so drops are not VU allocation, and report which condition ended the run. Rubric: Score 1 breakpoint (two warnings), Score 2 item 13; also makes the recovery run meaningful (recovery item).
6. **Code + rerun spike.** Raise `SPIKE_VUS` until the surge exceeds the measured limit of the mix (above ~343 req/s sustained breach), and cut `SPIKE_SLACK` to fit the new measurement. Rubric: Score 1 spike (two warnings) and recovery.
7. **Code + rerun cache.** Assert the cold pass is cold (e.g. first read of each key has no hit marker, or cache size at start) and repeat the run 3x with the spread. Rubric: Score 1 cache.
8. **Code + rerun regression (and one CI run).** Calibrate `CI_SLACK` from the committed CI history so the read limit is a few times the measured p95, not 19x. Rubric: Score 1 regression.
9. **Code + rerun api09 (both runs).** Add a ratio threshold on the with-writes run (e.g. DB queries or read p95 against the baseline) so the exit code means something; repeat the pair to put a spread on "p95 +6%". Rubric: Score 1 cache-flush.
