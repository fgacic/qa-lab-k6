# k6 load test

k6 load tests for the Toolshop practice shop's API, run against a self-hosted copy in Docker built from a pinned commit. The suite covers six test types and six user journeys. The centrepiece measures the cost of a real defect: every product write empties the API's whole cache.

> **Draft for the owner to confirm.** The numbers are real and dated. The wording of "What broke" and "What I would change" is a draft in the owner's voice.

- **Target:** the plain `sprint5` Toolshop API (nginx, php-fpm, MariaDB), the same commit the [UI](https://github.com/fgacic/qa-lab-playwright) and [API](https://github.com/fgacic/qa-lab-api) labs test, on `127.0.0.1:8093`. Never the public site.
- **Headline:** the API served catalogue reads up to about **1,050 per second** on a laptop (`results/breakpoint/20261129T131723Z`). Read p95 stayed at 5-13 ms in nearly every 5-second bucket up to 1,030/s (isolated buckets of 24-80 ms), was 41 ms at 1,061/s, and first crossed the 100 ms SLO at about 1,020/s delivered (302 ms) as the API's 5 php-fpm workers (API at 494% CPU) ran out of capacity and k6 could no longer start every planned iteration. The first bottleneck is php-fpm's pool of 5 workers, not the database (MariaDB 0% CPU at the breach bucket, peak 1.5%). A product write costs readers little (p95 +16%), but it multiplies database queries **17.6×** and makes the API accept signed-out tokens again (58 of 61 probes).

## What it tests

| Test type | Script | Load | Passes when |
|---|---|---|---|
| Smoke | `scenarios/smoke.js` | 1 user, every journey in turn, 1 min | the full SLO holds and no request gets an unexpected answer |
| Average load | `scenarios/average.js` | 120 shoppers (~95 req/s), 6.5 min | the SLO holds in the steady phase |
| Stress | `scenarios/stress.js` | 450 shoppers (359 req/s in the held phase, 386 in the peak bucket), held 4 min. In the latest run (`results/stress/20261129T141907Z`) the mix never crossed the plain read SLO: no bucket passed 26 ms, API at 186% CPU | latency may degrade to 3× the SLO, but errors may not rise above normal. It is a threshold the shop clears with room to spare; the load that does cross the SLO is the spike and the breakpoint |
| Spike | `scenarios/spike.js` | a judged minute at 120 shoppers (read p95 under the 100 ms SLO), then 120 → 1000 shoppers in 10 s (about 730 req/s), held 1 min, back to 120 | the shop stops failing requests during the surge (read p95 under 500 ms), and meets the plain SLO again after it, as it did in the baseline minute before |
| Breakpoint | `scenarios/breakpoint.js` | reads rising 100 → 1600/s (+50 every 20 s, 200 VUs pre-allocated), stops when read p95 passes 100 ms or errors pass 5%; dropped iterations (k6 behind) are reported and fail the run but do not stop it | it finds the ceiling (exit 99 by design), and `recovery.js` (90 reads/s, the average-load rate) meets the SLO right after |
| Soak | `scenarios/soak.js` | 120 shoppers for 25 min | the early, middle and late windows each meet the SLO |
| API-09 experiment | `scenarios/cache-flush.js` | 120 reads/s, once without and once with an admin product write every 15 s | the reads-only baseline meets the SLO; the comparison is the result |
| Cache effect | `scenarios/cache.js` | 1 user: 145 distinct reads, cold, warm, then revalidated by ETag | warm reads are measurably faster and every read carries `public, max-age=120` and an ETag |
| CI regression | `scenarios/regression.js` | 20 reads/s plus 5 shoppers, 2 min | read p95 under 75 ms (`REGRESSION_READ_P95_MS`, about 5× the laptop's 15.5 ms; provisional until real CI runs measure it), p99 under 200 ms, no unexpected answers. Not run in CI yet |

The shoppers run a weighted journey mix (`lib/mix.js`), with think time randomised between 1 and 3 s:

| Journey | Share | Requests |
|---|---|---|
| Browse | 35% | product list, category tree, brands, a category filter with a sort, a price filter on page 1–3 |
| Search | 20% | a search term, then its second page |
| Product detail | 20% | a product and its related products |
| Cart | 12% | create, add two products, change a quantity, remove a line, read it back |
| Account | 8% | profile, orders, favourites. Each virtual user registers its own customer account, signs in once and renews before the 5-minute token expires. Seeded accounts are never signed in to in a loop: three failures lock an account |
| Checkout | 5% | a cart turned into an invoice, then the order read back |

**SLO** (`lib/config.js`): read p95 < 100 ms and p99 < 250 ms; writes p95 < 300 ms; checkout p95 < 500 ms; under 1% unexpected answers. Each limit is set at about 4–10× the p95 measured on a quiet machine, so a real slowdown breaks it and laptop noise does not.

## Why these scenarios

- **An open model where the question is capacity.** The breakpoint, API-09 and CI regression tests send a fixed arrival rate of requests. A slow server cannot slow the arrivals down, so it cannot hide its own saturation. The shopper tests use a closed model (virtual users with think time), because that is how real visitors behave.
- **Phases are judged on their own.** Each run tags every request with its phase (ramp-up, steady, spike, recovered, early, late). The thresholds judge only the phase they are about: a ramp is never held to the SLO, and the spike test's pass condition is that the shop recovers afterwards.
- **The API-09 experiment is a controlled comparison.** Both runs start from a fresh reseed and have the same warm-up and read rate. The only difference is the writer. The writer puts back the price it read, so the catalogue never changes, but the flush still happens.
- **Server-side evidence beside every run.** `scripts/sample-server.sh` samples `docker stats` (CPU and memory per container), MariaDB's query counters, the size of the API's cache, the host's load and k6's own CPU every 2 s. `scripts/timeline.mjs` lines all of it up with k6's results in 5-second buckets, so a bottleneck is shown, not guessed.
- **Every unexpected answer is classified.** The request helper (`lib/http.js`) checks every status and counts surprises by class (5xx, auth, 4xx, network). That is how a business rule that looked like a load error was found (see "What broke").

## Why it runs locally

The hosted practicesoftwaretesting.com has no statement allowing load, and its licence only permits private, non-commercial copies. Load testing a site you don't run is not acceptable, so every request goes to a Docker stack on 127.0.0.1. `lib/config.js` refuses any other `BASE_URL` before a single request is sent. The research behind choosing this target, rather than Grafana's QuickPizza, is that it continues the story: the UI lab and the API lab found defects in this exact build, and this lab measures them under load.

**The numbers are relative, not absolute capacity.** They come from one laptop (local machine, 12 cores, Docker given 12 CPUs and 8 GB), with k6 running on the same machine as the stack. Heavy scenarios wait for a 1-minute host load below 4 before they start (the heavy runs in `results/` started at 2.0–3.9: stress at 2.02, spike at 2.87, breakpoint at 3.74). Light ones (smoke, regression, cache: one user or a light rate) run regardless: the three smoke runs in `results/smoke/` started at 2.2–3.0 and the regression run at 2.84, none flagged noisy; the three cache runs started at 2.75, 2.93 and 2.78. Recovery skips the wait on purpose, because it must start straight after the breakpoint, so its starting load is the breakpoint's own tail. Each run records its load at start and end (`meta.json`, `host.csv`) and is flagged noisy if the load passes 20 during it (lowered to 14, see "What broke"). Numbers from CI's shared 4-vCPU runner will only be a regression signal; none exist yet.

## How to run

You need Docker, k6 (v2.3) and Node 22.

```bash
npm ci
npm run toolshop:up        # start, seed and wait (http://127.0.0.1:8093); builds the images only if missing
npm run smoke              # 1 minute, every journey
npm run average            # each heavy script reseeds first, then waits for a quiet machine
npm run stress
npm run spike
npm run soak               # 25 minutes
npm run breakpoint         # breakpoint, then recovery
npm run api09              # the two runs and their comparison
npm run cache              # cold, warm and revalidated reads
npm run repeat             # average load 3×, with the spread
npm run lint               # eslint, k6 inspect on every scenario, actionlint
npm run toolshop:down
```

Every run writes to `results/<scenario>/<run id>/`: k6's summary (`summary.json`, `summary.md`), its HTML report with latency over time (`report.html`), the server samples, the 5-second timeline, and `meta.json` (machine, load, Toolshop commit, and whether the HTML report exists). k6 skips the HTML report for runs too short to chart, such as the 3-second cache run. The workflow is set up to run smoke and the regression check on every push and publish the HTML reports to GitHub Pages from main, but it has never run: nothing has been pushed with it. The heavy scenarios can be run there by hand (`workflow_dispatch`).

**Trend across runs.** The fixed thresholds only fail a run that is far too slow (read p95 above 75 ms in CI: `REGRESSION_READ_P95_MS` in `lib/profiles.js`, about 5× the laptop's 15.5 ms and provisional until real CI runs have measured it). To see a slow drift before that, every regression run on main will be added to `history.jsonl` on GitHub Pages (`scripts/trend.mjs`), and the Pages index will chart read p95 and p99 across runs. No CI run has happened yet: the repo has not been pushed with this workflow, so there is no CI result, no trend history and no calibration of the 75 ms limit, and every number in this README is from the laptop. Each CI run, pull requests included, will also be compared with the median of main's last 10 runs: more than 30% slower leaves a warning on the run (`::warning`), not a failure, because one run on a shared runner is noisy. In a team I'd use Grafana Cloud k6 or Prometheus with Grafana for this; a JSON file on Pages needs no account or server and is enough for one summary row per run.

## Results

Laptop runs on 2026-11-29 (local machine). Average, soak and the average-load repeat set come from the round-1 scripts (`lab_commit` 32651e0, or 1938906 after it, which only adds the CI trend). Breakpoint, recovery and API-09 were run on the round-2 scripts (`lab_commit` d318aed, clean tree). Smoke, regression, stress, spike and cache were rerun on the round-3 scripts (`lab_commit` 29951b1, clean tree, none flagged noisy); the starting host load of each run is in its `meta.json`. The full runs are in `results/`.

| Test | Load reached | Read p95 | Errors | Verdict |
|---|---|---|---|---|
| Smoke ×3 (`results/smoke/20261129T141312Z`, `…T141415Z`, `…T141535Z`) | 1 user | read p95 27.8–29.2 ms (over 55, 77 and 77 requests; the first pass made fewer calls); sign-in (bcrypt) 74–89 ms | 0 | pass, 3 of 3. Host load at start 2.2–3.0, none flagged noisy |
| Regression, run locally (`results/regression/20261129T141657Z`) | 23 req/s | 15.5 ms (limit 75; read p99 16.8 ms, limit 200) | 0 | pass. Host load at start 2.84 (light runs do not wait), peak 3.63, not flagged noisy. This is the laptop, not CI: the 75 ms limit is about 5× this and provisional until the first CI runs |
| Average (`results/average/20261129T124025Z`) | 96 req/s | 8.8 ms (steady) | 0 | pass |
| Stress (`results/stress/20261129T141907Z`) | 359 req/s held, 450 users (386 req/s in the peak bucket) | 9.2 ms (stressed; p99 15.0 ms; limit 300) | 0 | pass, and it did not bend: no 5-second bucket in the stressed phase passed 15.7 ms (the run's highest was 26.3 ms, at 75 s). See "Stress, honestly" |
| Spike (`results/spike/20261129T142834Z`) | 1000 users, 733 req/s during the surge (peak bucket 833) | baseline 8.1 ms (limit 100), 89.6 ms during the spike (limit 500; p99 210.8 ms), 8.7 ms after | 0 | pass: the held baseline minute (65 s, 91 req/s) met the plain SLO, and after the 30 s settling window the recovered phase did too (read p95 8.7 ms, p99 11.1 ms). The surge's phase-wide p95 stayed under 100 ms, but single buckets crossed it: the first 5-second bucket above it was at 200 s, 657 req/s, 231 ms, API at 450% CPU, MariaDB 24% (the run's MariaDB peak, 24.1%; API peak 453%) |
| Soak, 25 min (`results/soak/20261129T110117Z`) | 96 req/s | 9.1 / 11.5 / 9.2 ms (early / middle / late) | 0 | pass: no drift, API memory 57–71 MiB |
| Breakpoint (`results/breakpoint/20261129T131723Z`) | ramp to about 1,050 reads/s planned, 1,071 delivered in the peak bucket | 5.2 ms median; 195 ms over the whole run (cumulative, includes the breach); 302 ms in the breaching bucket | 0 | ceiling found by read p95 (the abort threshold; dropped iterations, 529 against a limit of 10, failed the run too but cannot abort it). Recovery at 90/s right after (`results/recovery/20261129T132420Z`): p95 6.0 ms, pass |

**Journeys under load.** Read p95 per route from the per-route rows in `results/average/20261129T124025Z/summary.md` (96 req/s) and `results/stress/20261129T141907Z/summary.md` (359 req/s held). Both are whole-run figures: the per-route rows carry no phase tag, so they include ramp-up and ramp-down. A dash means the summary has no row for that route.

| Journey | Request | Average p95 | Stress p95 |
|---|---|---|---|
| Browse | `GET /products` | 9.5 ms | 9.0 ms |
| | `GET /products?filter` | 9.2 ms | 8.6 ms |
| | `GET /categories/tree` | 6.8 ms | 7.9 ms |
| | `GET /brands` | 5.8 ms | 7.7 ms |
| Search | `GET /products/search` | 8.4 ms | 8.1 ms |
| Product detail | `GET /products/{id}` | 9.1 ms | 8.7 ms |
| | `GET /products/{id}/related` | 7.9 ms | 8.7 ms |
| Cart | `POST /carts` | 8.7 ms | 8.5 ms |
| | `POST /carts/{id}` (add) | 11.8 ms | 11.1 ms |
| | quantity change, remove line | – | – |
| Sign in + account | `POST /users/login` (bcrypt) | 74.3 ms | 64.5 ms |
| | `GET /users/me` | 8.7 ms | 9.8 ms |
| | orders, favourites | – | – |
| Checkout | `POST /invoices` | 19.0 ms | 16.8 ms |
| | order read-back | – | – |

The quantity change, line removal, orders, favourites and order read-back are not broken out per route in either summary, so I report no number for them. Sign-in is the slowest request by design (bcrypt, 64.5 ms p95 at stress). Nothing passes 100 ms in the stress run any more: the previous run's 115.6 ms sign-in was part of the bursts described below, which did not reproduce.

**Stress, honestly.** The latest stress run (`results/stress/20261129T141907Z`, round-3 scripts, 450 shoppers with the 300-account pool cap) shows no bursts. Overall read p95 was 9.2 ms in the stressed phase (p99 15.0 ms), 359 req/s held (386 in the peak bucket), 0 unexpected answers, and the highest 5-second read p95 bucket in the stressed phase was 15.7 ms (the highest in the whole run, 26.3 ms, was at 75 s in the warm-up/ramp, `timeline.csv`). The `signins` column is 0–23 per 5-second bucket in the stressed phase (mean 7.6) and there is no burst to compare it with. The API peaked at 186% CPU, MariaDB 10%, k6 85% of a core, host load at start 2.02, peak 6.31 (not flagged noisy). The previous run (`results/stress/20261129T104121Z`, committed at af0fa5e and since replaced, lab commit 32651e0) reported 59 ms read p95, 4 buckets of 177, 358, 214 and 415 ms and an API peak of 486% CPU at the same 356 req/s; its host load peaked at 11.25. That did not reproduce, and I cannot say why. The two runs differ in the account pool (450 registered accounts then, a cap of 300 shared by VUs now) and in host load (peak 11.25 then, 6.31 now), so a noisy machine is the likelier cause, but I did not isolate either. My earlier hypothesis, queueing on php-fpm's 5 workers, is also not supported: at 359 req/s the API used 186% CPU, well short of the roughly 494% it takes to saturate the pool in the breakpoint. One run each, so I treat "stress does not bend this API" as one clean sample, not a rule.

**Capacity.** The breakpoint ramp (100 → 1,600 reads/s, +50 every 20 s) ended at 408 s (`results/breakpoint/20261129T131723Z`, k6 exit 99, 0 unexpected answers). Read p95 was 5–13 ms in nearly every bucket from 300 s to 380 s (855 → 1,050 reads/s delivered), with isolated buckets at 79.5 ms (355 s, 995/s) and 24 ms. It was 33 ms at 385 s (1,071/s) and 41 ms at 390 s (1,061/s), then first crossed 100 ms at **395 s: 302 ms at 1,022 reads/s delivered** (`first_read_slo_breach` in `timeline.json`), 461 ms at 400 s and 572 ms in the last partial bucket. What stopped the run is the read p95 threshold: it is the only abort-enabled threshold that failed (the error rate passed, 0 unexpected). Dropped iterations (529, limit 10) also failed the run, but they have no abort and arrive in the same seconds, when k6 had to grow from 200 to 603 VUs because answers had slowed. So the honest statement is: on this laptop the API serves **about 1,000 to 1,050 catalogue reads per second** inside the SLO, and falls over within about 10 seconds above that. k6 used up to 89% of a core and the host load peaked at 11.6 (not flagged noisy), so I cannot fully separate the API's ceiling from the generator's, but the API's CPU (below) shows its workers saturated. The round-0 run that reported a ceiling at 364 reads/s (read p95 371 ms) is in git history: `results/breakpoint/20261129T000901Z` at commit bd50ea3 (`git show bd50ea3:results/breakpoint/20261129T000901Z/timeline.json`: 363.8 req/s, 371.3 ms, `peak_host_load1` 16.61). That run's host was loaded by another job and is not reproduced. The earlier probe `results/breakpoint/20261128T234303Z` (30-second steps, up to 400/s) found no ceiling, and agrees with this run.

**The first bottleneck is the API's worker pool.** At the breach bucket (395 s) the API container used **494% CPU** (`timeline.json` `first_read_slo_breach.api_cpu_pct`: 493.7, also the run's peak), and 452–482% in the buckets before it: its 5 php-fpm workers (`pm.max_children = 5`, the image's default) were all busy. MariaDB used **0%** at the breach (peak 1.5%), because the cache keeps reads away from it, nginx 28%, and k6 80% of one core (peak 89%). The laptop was not the limit. The spike run agrees: its API peaked at 453% CPU (MariaDB 24%, k6 92% of a core), and its first bucket over the SLO was at 450%. The latest stress run stayed at 186% (MariaDB 10%) and never crossed the SLO.

**The API-09 cost.** At 120 reads/s with one product write every 15 s (21 writes), against the same run without writes (`results/api09/20261129T133543Z/comparison.md`; the with-writes run exited 0, `with-writes-exit-code`, and the comparison's pin, which fails the day a defect stops reproducing, exited 0: both defects reproduced). Both runs started from a fresh reseed at host load 3.56 and 3.88:

| Measured phase | Reads only | With writes |
|---|---|---|
| Read p50 / p95 / p99 | 4.9 / 5.7 / 6.6 ms | 4.9 / 6.7 / 7.7 ms |
| Reads within 3 s after a write, p95 | – | 7.5 ms (other reads: 5.9 ms) |
| MariaDB queries per second | 4.9 | **86.9 (17.6×)** |
| Cache entries (lowest sample) | 151 | 76 |
| Signed-out token accepted (API-43) | 0 of 61 probes | **58 of 61 probes** |

The latency cost is real but small: p95 rises 16% (5.7 to 6.7 ms) and p99 17%, and reads within 3 seconds of a write have a p95 27% above the other reads (7.5 against 5.9 ms). On a shop of 50 products, rebuilding a cache entry costs about 2 ms. The database pays far more: every flush throws away the cached pages (down to 76 of 151 in the lowest sample), and the readers rebuild them from MariaDB, so query traffic rises 17.6×. On a larger catalogue, or with a write every few seconds, that would become the bottleneck. The security side is the sharper finding: while an admin edits products, a signed-out user's token works again almost all the time (58 of 61 probes). The round-1 pair measured 19× and 54 of 61; the two pairs agree on the finding, and the ratios differ by about 10%.

**The cache effect.** On a freshly cleared cache, the 145 distinct reads take a median of **6.2–6.4 ms cold and 4.4–4.6 ms warm** in three runs, each after its own reseed (`results/repeatability/cache-20261129T143552Z/repeatability.md`; runs `results/cache/20261129T143554Z-repeat-20261129T143552Z-1` to `-3`, host load at start 2.75, 2.93 and 2.78, none flagged noisy; peak load is n/a because these 5-second runs have no host samples). That is 1.34–1.43× faster, saving about 1.5–1.9 ms per request (medians from each run's `summary.json`: cold 6.376, 6.155, 6.316 ms; warm 4.459, 4.611, 4.439 ms). The cold-phase read p50 across the three runs has a coefficient of variation of 1.6% (cold p95 7.4–8.2 ms). The cold pass is asserted, not assumed: a check (`checks{phase:verdict}`) requires cold reads to be slower than warm ones key by key, and it passed in all three runs. The counts are recorded as metrics in each `summary.json` (`cache_keys_cold_slower` / `cache_keys_total`): **144 of 145, 143 of 145 and 143 of 145 keys** (the other keys, 1–2 per run, were not slower cold: those entries were probably already warm). Most of a request is Laravel starting up, not the query that the cache saves. Every catalogue read carries `Cache-Control: max-age=120, public` and an ETag. A revalidation with `If-None-Match` gets 304 with no body, but takes **4.5 ms (medians 4.519, 4.494, 4.523), no faster than a warm read**. That fits the API building the full response before comparing ETags, but I did not measure that separately: it is an inference. By HTTP semantics `max-age=120` lets a browser or CDN skip the request for two minutes and a revalidation saves bandwidth, not server time; this lab did not measure a browser or CDN. k6 has no HTTP cache, so every scenario here is the worst case: no client-side caching at all.

**Repeatability.** Three average runs on a quiet host (load at start 3.44, 3.65, 3.72; none flagged noisy, none left out), steady phase (`results/repeatability/average-20261129T115707Z/repeatability.md`): read p95 mean **8.8 ms**, standard deviation 0.2 ms, coefficient of variation **1.7%**, range 8.6–8.9 ms; p99 mean 10.9 ms (CV 2.8%); throughput 96.1 req/s (CV 0.4%). The round-0 set had one run invalidated by a neighbour job (host load 3.7 → 65.8, read p95 465 ms); it is kept as history in `results/average/20261129T015518Z-repeat-20261129T014148Z-3` (see "What broke").

**What to investigate next.**
- Raise `pm.max_children` and repeat the breakpoint. If the ceiling moves with the worker count, the pool is confirmed as the bottleneck. If it doesn't, the next limit is CPU. Run k6 on a second machine, to tell an API ceiling from a k6 one.
- Run the API-09 experiment on a larger catalogue and with more frequent writes, to find where the 17.6× query amplification turns into latency.
- Rerun API-09 against a Redis-backed build, where `Cache::tags()` works and the flush should only touch product keys.

## What broke

- **A business rule looked like a load error.** The first average run had 24 unexpected 400s on cart quantity changes. The error counter tags every unexpected answer with its route and status, which showed they all came from one call. Toolshop allows only one "Thor Hammer" per cart, and the journey set the quantity of a random product to 2. The product is now listed as single-unit in `data/catalogue.json` and left out of the cart picks. A retry or a looser error threshold would have hidden it.
- **My setup warmed the cache it was about to measure cold.** The first cache run read the product list pages in `setup()` to collect product ids, so the "cold" pass found them already cached. Setup now reads through a list key that the passes never touch (`sort=name,asc`).
- **My first capacity number was wrong.** I had set the SLO from intuition (read p95 < 250 ms, before measuring anything; the first breakpoint run to 400 reads/s never broke it, because a quiet read takes about 10 ms), and the SLO is now derived from measured baselines (4–10× the quiet p95). Then the next breakpoint run reported a ceiling of 364 reads/s. That run (`results/breakpoint/20261129T000901Z` at commit bd50ea3; its `timeline.json` there shows `peak_host_load1` 16.61 and a first breach at 363.8 req/s, read p95 371.3 ms) had its host load climb to 16.6 while another job ran, which was under my noisy limit of 20, so it was not flagged. On a quiet host the same test reached about 1,050 reads/s (`results/breakpoint/20261129T131723Z`). The limit is now 14: above every committed run's host-load peak (heavy runs 4.3–6.6, the breakpoint 11.56 and the recovery 11.2, which starts straight after it) and above the round-0 probe `results/breakpoint/20261128T234303Z` (12.6), and below that contaminated run (16.61, in git at bd50ea3).
- **A neighbour invalidated a run halfway through.** One repeatability run started at host load 3.7 and ended at 65.8, when another job started on the machine. Its read p95 was 465 ms, against about 11 ms for the clean runs. The load check at the start could not catch it, so the timeline now flags any run whose host load passes 20 during the run, and the repeatability figures leave flagged runs out while still listing them.
- **The Mac went to sleep and my wait counted it.** The repeat set was waiting for a quiet machine when the Mac idle-slept for seven hours. The load wait had a wall-clock deadline, so on waking it gave up at once. Worse, a sleep during a run would have frozen k6 and the stack together and left a result that looked real. Runs now keep the Mac awake (`caffeinate -i`), the wait counts awake checks rather than clock time, and a run whose server samples stop for more than 30 s is flagged and left out.

## What I would change

- **Keep php-fpm's default pool, on purpose.** Five workers is low for production, and raising it would lift the ceiling. I kept it because the lab measures Toolshop as it ships, the same image the other labs test. Tuning it first would have measured my configuration instead. The README names the pool as the bottleneck and the experiment that would confirm it.
- **Measure the file-cache build, not a Redis one.** In production, Toolshop's cache is Redis with tags, where a product write flushes only product keys. The build here (and in the sister labs) uses the file store, where the same write empties everything. I measured the build the defect was found on. The trade-off is that the API-09 numbers describe that build, not production.
- **Starting again, I'd measure before writing a single threshold.** A short probe of the quiet baseline and a first breakpoint would have given the SLO and the profile sizes on day one. Writing them from intuition cost a full round of runs.

## What I chose not to cover, and why

- **Every endpoint.** Endpoint coverage is the [API lab's](https://github.com/fgacic/qa-lab-api) job (all 88 operations). Load coverage here means the test types, the journeys and the questions above.
- **The seven reports.** They are throttled to 60 requests per minute per user, so loading them would measure the rate limiter, not the app.
- **Admin catalogue writes**, apart from the single API-09 writer. Each one flushes the whole cache (API-09), so more of them in the mix would turn every scenario into the API-09 experiment.
- **Failed sign-ins.** Three in a row lock an account (423), so they would lock the accounts the test uses rather than measure anything.
- **TOTP and the invoice PDFs.** TOTP needs a fresh one-time code per sign-in, and a scheduled command makes the PDFs, so neither has a meaningful load path.
- **The `sprint5-performance` build.** It adds designed slowdowns per IP, and every k6 user shares one IP, so its numbers would measure the middleware, not capacity.

---
Tools: k6, Docker, MariaDB, Node, GitHub Actions · Part of the [qa-lab](https://github.com/fgacic?tab=repositories&q=topic:qa-lab) series.
