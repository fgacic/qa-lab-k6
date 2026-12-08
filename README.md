# k6 load test

k6 load tests for the Toolshop practice shop's API, run against a self-hosted copy in Docker built from a pinned commit. The suite covers six test types and six user journeys. The centrepiece measures the cost of a real defect: every product write empties the API's whole cache.

**Live report: [fgacic.github.io/qa-lab-k6](https://fgacic.github.io/qa-lab-k6/)**: every committed run's k6 HTML report, the latest CI run, and read latency charted across CI runs. How the page is laid out and how to read it: [The live report](#the-live-report).

> **Draft for the owner to confirm.** The numbers are real and dated. The wording of "What broke" and "What I would change" is a draft in the owner's voice.

- **Target:** the plain `sprint5` Toolshop API (nginx, php-fpm, MariaDB), the same commit the [UI](https://github.com/fgacic/qa-lab-playwright) and [API](https://github.com/fgacic/qa-lab-api) labs test, on `127.0.0.1:8093`. Never the public site.
- **Headline:** the API served catalogue reads at about **1,050 to 1,100 per second** on a local machine (`results/breakpoint/20261129T154852Z`). Read p95 stayed at 5-13 ms in nearly every 5-second bucket up to 1,056/s (isolated buckets of 33 ms at 991/s and 156 ms at 1,064/s), was 20-29 ms at 1,084-1,107/s, and was first over the 100 ms SLO for two buckets running at about 1,113/s delivered (158 ms) as the API's 5 php-fpm workers (API at 492% CPU) ran out of capacity and k6 could no longer start every planned iteration. The first bottleneck is php-fpm's pool of 5 workers, not the database (MariaDB 0% CPU at the breach bucket, peak 1.7%). A product write costs readers little (p95 +17%), but it multiplies database queries **14.3×** and makes the API accept signed-out tokens again (57 of 61 probes).

## The live report

[fgacic.github.io/qa-lab-k6](https://fgacic.github.io/qa-lab-k6/) is rebuilt by CI on every push to main (`scripts/build-site.mjs`). It has three parts:

| Part | What it shows | Where it comes from |
|---|---|---|
| **Read latency across CI runs** | Read p95 (solid) and p99 (dashed) of every CI regression run on main, a dotted drift limit (1.3× the median of the last 10 runs), a hover readout and a table view | `history/history.jsonl`, one row per CI run (`scripts/trend.mjs`); the chart starts with the second run |
| **Latest CI run** | The smoke and regression reports of the latest push to main, on a shared GitHub runner | the CI job's own `results/` |
| **Headline runs (local machine, committed)** | Every run committed under `results/`, grouped by test: the numbers this README quotes | `results/<test>/<run id>/` |

Each row is one run. **Click the row** to open its pass/fail table and latency per route (`summary.md`); **click the run's name** to open k6's own HTML report. A label says what the run is when a test appears more than once:

| Label | Why the test appears more than once |
|---|---|
| smoke run 1–3 of 3 | Every gate runs smoke three times in a row: one green run could be luck |
| repeatability run 1–3 of 3 | Average load run three times on a fresh reseed, to state the spread (`results/repeatability/`) |
| API-09 baseline / API-09 with writes | The API-09 experiment is two runs: the same reads without and with a product write every 15 s (`results/api09/`) |
| history | A run from an earlier version of the scripts, kept because "What broke" cites it (the first breakpoint probe, and the run a neighbour job spoiled) |

**Reading a k6 report.** The top chart, *HTTP Performance overview*, puts request rate, p95 response time and failed requests on one time axis: that is where a ramp, a surge or a breaking point shows. Below it, *VUs* (virtual users over time), *Transfer Rate*, *HTTP Request Duration* (avg, p90, p95, p99) and *Iteration Duration* (one pass of the script), and further down the *Timings* chapter breaks request time into its phases. The cache experiment has no HTML report: at 3 seconds, its runs are too short for k6 to chart (its numbers are in `summary.json`).

**Open these first:**
- [Breakpoint](https://fgacic.github.io/qa-lab-k6/runs/breakpoint/20261129T154852Z/report.html): reads climbing until p95 jumps at about 1,110/s, then [recovery](https://fgacic.github.io/qa-lab-k6/runs/recovery/20261129T155609Z/report.html) right after it.
- [Spike](https://fgacic.github.io/qa-lab-k6/runs/spike/20261129T151550Z/report.html): 120 to 1,000 users in 10 s and back; latency rises during the surge and returns.
- [Soak](https://fgacic.github.io/qa-lab-k6/runs/soak/20261129T152301Z/report.html): 25 flat minutes at average load.
- The API-09 pair: [reads only](https://fgacic.github.io/qa-lab-k6/runs/cache-flush/20261129T155844Z-reads-only-20261129T155842Z/report.html) and [with product writes](https://fgacic.github.io/qa-lab-k6/runs/cache-flush/20261129T160449Z-with-writes-20261129T155842Z/report.html); the comparison is in `results/api09/20261129T155842Z/comparison.md`.

The k6 reports are scrubbed before they are committed or published: k6 embeds the script's absolute path, which would show the machine's user name and folders, so `scripts/scrub-report.mjs` rewrites it to `scenarios/<name>.js`, and runs record only "local machine" or "GitHub Actions runner".

## What it tests

| Test type | Script | Load | Passes when |
|---|---|---|---|
| Smoke | `scenarios/smoke.js` | 1 user, every journey in turn, 1 min | the full SLO holds and no request gets an unexpected answer |
| Average load | `scenarios/average.js` | 120 shoppers (~95 req/s), 6.5 min | the SLO holds in the steady phase |
| Stress | `scenarios/stress.js` | 450 shoppers (358 req/s in the held phase, 382 in the peak bucket), held 4 min. In the latest run (`results/stress/20261129T150714Z`) the mix never came near the plain read SLO: the highest 5-second read p95 in the held phase was 18.1 ms, API at 200% CPU | the plain SLO holds in the held phase (read p95 < 100 ms, writes < 300 ms, checkout < 500 ms, errors < 1%). It is a threshold the shop clears with room to spare; the load that does cross the SLO is the spike and the breakpoint |
| Spike | `scenarios/spike.js` | a judged minute at 120 shoppers (read p95 under the 100 ms SLO), then 120 → 1000 shoppers in 10 s (about 730 req/s), held 1 min, back to 120 | the shop stops failing requests during the surge (read p95 under 500 ms), and meets the plain SLO again after it, as it did in the baseline minute before |
| Breakpoint | `scenarios/breakpoint.js` | reads rising 100 → 1600/s (+50 every 20 s, 200 VUs pre-allocated), stops when read p95 passes 100 ms or errors pass 5%; dropped iterations (k6 behind) are reported and fail the run but do not stop it | it finds the ceiling (exit 99 by design), and `recovery.js` (90 reads/s, the average-load rate) meets the SLO right after |
| Soak | `scenarios/soak.js` | 120 shoppers for 25 min | the early, middle and late windows each meet the SLO, and the middle and late read p95 also stay under a 30 ms drift limit (about 3.5× the early window), so a slow drift fails long before 100 ms |
| API-09 experiment | `scenarios/cache-flush.js` | 120 reads/s, once without and once with an admin product write every 15 s | the reads-only baseline meets the SLO; the comparison is the result |
| Cache effect | `scenarios/cache.js` | 1 user: 145 distinct reads, cold, warm, then revalidated by ETag | warm reads are measurably faster and every read carries `public, max-age=120` and an ETag |
| CI regression | `scenarios/regression.js` | 20 reads/s plus 5 shoppers, 2 min | read p95 under 75 ms (`REGRESSION_READ_P95_MS`, about 5× the local machine's 15.2 ms; the first CI run measured 10.7 ms, so it stays provisional until the trend has more runs), p99 under 200 ms, no unexpected answers. Runs in CI on every push |

The shoppers run a weighted journey mix (`lib/mix.js`), with think time randomised between 1 and 3 s:

| Journey | Share | Requests |
|---|---|---|
| Browse | 35% | product list, category tree, brands, a category filter with a sort, a price filter on page 1–3 |
| Search | 20% | a search term, then its second page |
| Product detail | 20% | a product and its related products |
| Cart | 12% | create, add two products, change a quantity, remove a line, read it back |
| Account | 8% | profile, orders, favourites. Each virtual user registers its own customer account, signs in once and renews before the 5-minute token expires. Seeded accounts are never signed in to in a loop: three failures lock an account |
| Checkout | 5% | a cart turned into an invoice, then the order read back |

**SLO** (`lib/config.js`): read p95 < 100 ms and p99 < 250 ms; writes p95 < 300 ms; checkout p95 < 500 ms; under 1% unexpected answers. They are user-facing objectives, not regression detectors. Against the quiet steady-state figures of `results/average/20261129T150027Z/summary.md` (read p95 8.4 ms, p99 10.6 ms, write p95 10.8 ms, checkout p95 17.3 ms), the read p95 limit is about 12× (100/8.4), the read p99 limit about 24× (250/10.6), the write limit about 28× (300/10.8) and the checkout limit about 29× (500/17.3). A real slowdown breaks the read limit and local noise does not; the write and checkout limits are what a shopper would tolerate, so they are far looser than the quiet figures.

## Why these scenarios

- **An open model where the question is capacity.** The breakpoint, API-09 and CI regression tests send a fixed arrival rate of requests. A slow server cannot slow the arrivals down, so it cannot hide its own saturation. The shopper tests use a closed model (virtual users with think time), because that is how real visitors behave.
- **Phases are judged on their own.** Each run tags every request with its phase (ramp-up, steady, spike, recovered, early, late). The thresholds judge only the phase they are about: a ramp is never held to the SLO, and the spike test's pass condition is that the shop recovers afterwards.
- **The API-09 experiment is a controlled comparison.** Both runs start from a fresh reseed and have the same warm-up and read rate. The only difference is the writer. The writer puts back the price it read, so the catalogue never changes, but the flush still happens.
- **Server-side evidence beside every run.** `scripts/sample-server.sh` samples `docker stats` (CPU and memory per container), MariaDB's query counters, the size of the API's cache, the host's load and k6's own CPU every 2 s. `scripts/timeline.mjs` lines all of it up with k6's results in 5-second buckets, so a bottleneck is shown, not guessed.
- **Every unexpected answer is classified.** The request helper (`lib/http.js`) checks every status and counts surprises by class (5xx, auth, 4xx, network). That is how a business rule that looked like a load error was found (see "What broke").

## Why it runs locally

The hosted practicesoftwaretesting.com has no statement allowing load, and its licence only permits private, non-commercial copies. Load testing a site you don't run is not acceptable, so every request goes to a Docker stack on 127.0.0.1. `lib/config.js` refuses any other `BASE_URL` before a single request is sent. The research behind choosing this target, rather than Grafana's QuickPizza, is that it continues the story: the UI lab and the API lab found defects in this exact build, and this lab measures them under load.

**The numbers are relative, not absolute capacity.** They come from one local machine (12 cores, Docker given 12 CPUs and 8 GB), with k6 running on the same machine as the stack. Heavy scenarios wait for a 1-minute host load below 4 before they start (the heavy runs in `results/` started at 2.3–3.8: stress at 2.27, spike at 3.55, breakpoint at 3.12, soak 3.08, average 3.76, API-09 3.27 and 2.9, the three repeat runs 3.69, 2.68 and 3.01). Light ones (smoke, regression, cache: one user or a light rate) run regardless: the three smoke runs in `results/smoke/` started at 2.2–4.1 and the regression run at 3.16, none flagged noisy; the three cache runs started at 3.82, 3.91 and 3.92. Recovery skips the wait on purpose, because it must start straight after the breakpoint, so its starting load (8.17) is the breakpoint's own tail. Each run records its load at start and end (`meta.json`, `host.csv`) and is flagged noisy if the load passes 14 during it (see "What broke"); none of the runs below was flagged. Numbers from CI's shared 4-vCPU runner will only be a regression signal; none exist yet.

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

**Trend across runs.** The fixed thresholds only fail a run that is far too slow (read p95 above 75 ms in CI: `REGRESSION_READ_P95_MS` in `lib/profiles.js`, about 5× the local machine's 15.2 ms (`results/regression/20261129T145747Z`) and provisional until real CI runs have measured it). To see a slow drift before that, every regression run on main will be added to `history.jsonl` on GitHub Pages (`scripts/trend.mjs`), and the Pages index will chart read p95 and p99 across runs. The first CI run on GitHub's shared runner ([run 46303620808](https://github.com/fgacic/qa-lab-k6/actions/runs/46303620808), 2026-11-29) passed smoke (read p95 14.5 ms, 0 unexpected answers) and regression (steady read p95 10.7 ms against the 75 ms limit): the runner was faster than the local machine (15.2 ms). One run is not a calibration, so the limit stays provisional until the trend history holds several runs. Every other number in this README is from the local machine. Each CI run, pull requests included, will also be compared with the median of main's last 10 runs: more than 30% slower leaves a warning on the run (`::warning`), not a failure, because one run on a shared runner is noisy. In a team I'd use Grafana Cloud k6 or Prometheus with Grafana for this; a JSON file on Pages needs no account or server and is enough for one summary row per run.

## Results

Runs on the local machine on 2026-11-29; the charts behind each row are on the [live report](https://fgacic.github.io/qa-lab-k6/). Every run below is from one full gate on the round-4 scripts (`lab_commit` 3c65a56, clean tree, none flagged noisy); the starting host load of each run is in its `meta.json`. The two exceptions are kept as labelled history: `results/breakpoint/20261128T234303Z` (round-0 probe) and `results/average/20261129T015518Z-repeat-20261129T014148Z-3` (the run a neighbour job invalidated, see "What broke"). Runs from earlier rounds were removed and are in git history.

| Test | Load reached | Read p95 | Errors | Verdict |
|---|---|---|---|---|
| Smoke ×3 (`results/smoke/20261129T145340Z`, `…T145459Z`, `…T145617Z`) | 1 user | read p95 27.5–30.5 ms (each run made 77 requests in all, setup included, not 77 reads); sign-in (bcrypt) 88–93 ms | 0 | pass, 3 of 3. Host load at start 2.2–4.1, none flagged noisy |
| Regression, run locally (`results/regression/20261129T145747Z`) | 24 req/s | 15.2 ms in the judged steady phase (limit 75; read p99 16.6 ms, limit 200; a 30 s warm-up is not judged) | 0 | pass. Host load at start 3.16 (light runs do not wait), peak 4.47, not flagged noisy. This is the local machine, not CI: the 75 ms limit is about 5× this; the first CI run measured 10.7 ms |
| Average (`results/average/20261129T150027Z`) | 96 req/s (setup of 120 accounts: 7 s) | 8.4 ms (steady; p99 10.6 ms) | 0 | pass |
| Stress (`results/stress/20261129T150714Z`) | 358 req/s held, 450 users (382 req/s in the peak bucket; setup of 450 accounts: 25 s) | 8.9 ms (stressed; p99 13.8 ms; limit 100) | 0 | pass under the plain SLO, and it did not bend: no 5-second bucket in the stressed phase passed 18.1 ms (the run's highest, 30.8 ms, was the 5-second teardown bucket at 505 s, the highest before it 28.7 ms in the warm-up at 25 s). See "Stress, honestly" |
| Spike (`results/spike/20261129T151550Z`) | 1000 users, 731 req/s during the surge (peak bucket 831; setup of 1,000 accounts: 65 s) | baseline 8.2 ms (limit 100), 85.7 ms during the spike (limit 500; p99 144.2 ms), 8.5 ms after | 0 | pass: the held baseline minute (65 s, 91 req/s) met the plain SLO, and after the 30 s settling window the recovered phase did too (read p95 8.5 ms, p99 10.8 ms). The surge's phase-wide p95 stayed under 100 ms, but single buckets crossed it: the first 5-second bucket above it was at 190 s, 671 req/s, 106 ms, API at 452% CPU (the run's peak), MariaDB 20% (run peak 24.6%), k6 60% of a core (run peak 142%, so k6 was not idle either); buckets at 195 s (174 ms) and 205 s (111 ms) crossed it too |
| Soak, 25 min (`results/soak/20261129T152301Z`) | 96 req/s (setup of 120 accounts: 7 s) | 8.4 / 8.7 / 8.7 ms (early / middle / late; p99 10.4 / 11.1 / 11.5) | 0 | pass, including the drift gate (middle and late read p95 < 30 ms): no drift, API memory 56–69 MiB |
| Breakpoint (`results/breakpoint/20261129T154852Z`) | ramp to about 1,100 reads/s planned, 1,128 delivered in the peak bucket | 5.0 ms median; 101 ms over the whole run (cumulative, includes the breach); 158 ms in the first sustained breaching bucket | 0 | ceiling found by read p95 (the abort threshold, k6 exit 99, stopped at 428 s; dropped iterations, 204 against a limit of 10, failed the run too but cannot abort it). `scripts/breakpoint.sh` reported "stopped by read p95 > 100 ms … and dropped iterations", so recovery ran (`AFTER_OVERLOAD=1`). Recovery at 90/s right after (`results/recovery/20261129T155609Z`, started at host load 8.17): p95 6.1 ms in the settling and the recovered phase, pass |

**Journeys under load.** Read p95 per route from the per-route rows in `results/average/20261129T150027Z/summary.md` (96 req/s) and `results/stress/20261129T150714Z/summary.md` (358 req/s held). Both are whole-run figures: the per-route rows carry no phase tag, so they include ramp-up and ramp-down.

| Journey | Request | Average p95 | Stress p95 |
|---|---|---|---|
| Browse | `GET /products` | 8.9 ms | 8.9 ms |
| | `GET /products?filter` | 8.7 ms | 8.6 ms |
| | `GET /categories/tree` | 6.7 ms | 7.9 ms |
| | `GET /brands` | 5.7 ms | 7.5 ms |
| Search | `GET /products/search` | 8.0 ms | 7.8 ms |
| Product detail | `GET /products/{id}` | 9.0 ms | 8.5 ms |
| | `GET /products/{id}/related` | 7.8 ms | 8.6 ms |
| Cart | `POST /carts` | 8.3 ms | 8.0 ms |
| | `POST /carts/{id}` (add) | 11.3 ms | 10.7 ms |
| | `PUT /carts/{id}/product/quantity` | 8.4 ms | 9.5 ms |
| | `DELETE /carts/{id}/product/{id}` | 10.2 ms | 9.4 ms |
| | `GET /carts/{id}` | 8.1 ms | 9.0 ms |
| Sign in + account | `POST /users/login` (bcrypt) | 72.6 ms | 63.1 ms |
| | `GET /users/me` | 7.9 ms | 8.7 ms |
| | `GET /favorites` | 7.2 ms | 9.0 ms |
| Checkout | `POST /invoices` | 18.3 ms | 16.4 ms |
| | `GET /invoices` | 12.0 ms | 11.3 ms |
| | `GET /invoices/{id}` | 11.2 ms | 13.0 ms |

Every route the mix sends now has its own row. Sign-in is the slowest request by design (bcrypt, 72.6 ms p95 at average and 63.1 ms at stress). Nothing passes 100 ms in either run. The previous round's stress run had a 115.6 ms sign-in as part of bursts that did not reproduce (see below).

**Stress, honestly.** The latest stress run (`results/stress/20261129T150714Z`, round-4 scripts, 450 shoppers each with their own account) shows no bursts. Read p95 was 8.9 ms in the stressed phase (p99 13.8 ms), 358 req/s held (382 in the peak bucket), 0 unexpected answers, and the highest 5-second read p95 bucket in the stressed phase was 18.1 ms (at 380 s; `timeline.csv`). Elsewhere in the run the highest were 28.7 ms in the warm-up (25 s) and 30.8 ms in the 5-second teardown bucket (505 s, where setup and teardown requests dominate). The `signins` column is 0–19 per 5-second bucket in the stressed phase (mean 7.6) and there is no burst to compare it with. The API peaked at 200% CPU, MariaDB 10%, k6 97% of a core, host load at start 2.27, peak 4.5 (not flagged noisy). The round-1 run (`results/stress/20261129T104121Z`, committed at 8f6aeee and since replaced, lab commit de8489c) reported 59 ms read p95, 4 buckets of 177, 358, 214 and 415 ms and an API peak of 486% CPU at the same 356 req/s; its host load peaked at 11.25 (`git show 8f6aeee:results/stress/20261129T104121Z/timeline.json`). That did not reproduce in the round-3 run (359 req/s, 9.2 ms, API 186%, `results/stress/20261129T141907Z` at adf962b) or in this one, and I cannot say why. The one difference I had suspected, the account pool (450 registered accounts in round 1, a cap of 300 shared by VUs in round 3), is now ruled out as the cause: this run again has one account per VU (450) and still shows no bursts. What remains different is host load (peak 11.25 then, 4.5 now), so a noisy machine is the likelier cause, but I did not test that. My earlier hypothesis, queueing on php-fpm's 5 workers, is also not supported: at 358 req/s the API used 200% CPU, well short of the roughly 492% it takes to saturate the pool in the breakpoint. Of three runs at 450 shoppers, the two on a quiet host did not bend, so I treat "stress does not bend this API" as a repeated result, not a rule.

**Capacity.** The breakpoint ramp (100 → 1,600 reads/s, +50 every 20 s) was stopped at 428 s (`results/breakpoint/20261129T154852Z`, k6 exit 99, 0 unexpected answers). Read p95 was 5–13 ms in nearly every bucket from 290 s to 380 s (831 → 1,056 reads/s delivered), with isolated buckets of 33 ms (355 s, 991/s) and 18.6 ms (365 s). At 385 s (1,064/s) one bucket reached 155.6 ms while k6 briefly grew from 5 to 127 VUs, then the next buckets were back at 20–29 ms (390–400 s, 1,085–1,107/s), 61 ms and 68 ms (405 and 410 s, 1,109 and 1,128/s: the run's peak delivered rate), and then read p95 stayed over 100 ms for good at **415 s: 158 ms at 1,113 reads/s delivered** (`first_read_slo_breach` in `timeline.json`, which counts the first two consecutive buckets over the SLO), 247 ms at 420 s and 303 ms in the last partial bucket. What stopped the run is the read p95 threshold, which is cumulative over the whole run: it ended at 101 ms, so the abort lags the real breach by about 13 s. It is the only abort-enabled threshold that failed (the error rate passed, 0 unexpected). Dropped iterations (204, limit 10) also failed the run, but they have no abort, and they come with the breach, when k6 had to grow from 200 to 340 VUs because answers had slowed. So the honest statement is: on this machine the API serves **about 1,050 to 1,100 catalogue reads per second** inside the SLO, and falls over soon above that. The first quiet-host run (`results/breakpoint/20261129T131723Z` at 38359a5, `git show 38359a5:results/breakpoint/20261129T131723Z/timeline.json`) put the sustained breach at 395 s, 1,022 reads/s (302 ms), peak delivered 1,071/s: about 8% lower than this run, so the sustained breach moves by roughly that much between runs. k6 used up to 83% of a core and the host load peaked at 9.53 (start 3.12, end 8.17; not flagged noisy), so I cannot fully separate the API's ceiling from the generator's, but the API's CPU (below) shows its workers saturated. The round-0 run that reported a ceiling at 364 reads/s (read p95 371 ms) is in git history: `results/breakpoint/20261129T000901Z` at commit c45c492 (`git show c45c492:results/breakpoint/20261129T000901Z/timeline.json`: 363.8 req/s, 371.3 ms, `peak_host_load1` 16.61). That run's host was loaded by another job and is not reproduced. The earlier probe `results/breakpoint/20261128T234303Z` (30-second steps, up to 400/s) found no ceiling, and agrees with this run.

**The first bottleneck is the API's worker pool.** At the breach bucket (415 s) the API container used **492% CPU** (`timeline.json` `first_read_slo_breach.api_cpu_pct`: 491.8, also the run's peak), and 430–490% in the buckets before it: its 5 php-fpm workers (`pm.max_children = 5`, the image's default) were all busy. MariaDB used **0%** at the breach (peak 1.7%), because the cache keeps reads away from it, nginx 22% (the run's peak), and k6 66% of one core (peak 83%). The local machine was not the limit. The spike run agrees: its API peaked at 452% CPU (MariaDB 24.6%, k6 142% of a core), and its first bucket over the SLO was at 452%. The latest stress run stayed at 200% (MariaDB 10%) and never came near the SLO.

**The API-09 cost.** At 120 reads/s with one product write every 15 s (21 writes), against the same run without writes (`results/api09/20261129T155842Z/comparison.md`; the reads-only run met its SLO, the with-writes run exited 0, `with-writes-exit-code`, and the comparison's pin, which fails the day a defect stops reproducing, exited 0: both defects reproduced). Both runs started from a fresh reseed at host load 3.27 and 2.9:

| Measured phase | Reads only | With writes |
|---|---|---|
| Read p50 / p95 / p99 | 4.8 / 5.7 / 6.6 ms | 4.8 / 6.6 / 7.8 ms |
| Reads within 3 s after a write, p95 | – | 7.5 ms (other reads: 5.9 ms) |
| MariaDB queries per second | 4.8 | **68.9 (14.3×)** |
| Cache entries (lowest sample) | 151 | 40 |
| Signed-out token accepted (API-43) | 0 of 61 probes | **57 of 61 probes** |

The latency cost is real but small: p95 rises 17% (5.7 to 6.6 ms, 1.17× unrounded) and p99 18%, the slowest read goes from 17 to 162 ms (one read during the run, not a trend), and reads within 3 seconds of a write have a p95 27% above the other reads (7.5 against 5.9 ms). On a shop of 50 products, rebuilding a cache entry costs about 2 ms. The database pays far more: every flush throws away the cached pages (down to 40 of 151 in the lowest sample, 122 on average), and the readers rebuild them from MariaDB, so query traffic rises 14.3×. On a larger catalogue, or with a write every few seconds, that would become the bottleneck. The security side is the sharper finding: while an admin edits products, a signed-out user's token works again almost all the time (57 of 61 probes). Three pairs now agree on the finding and differ in the ratio: 19× and 54 of 61 in round 1 (8f6aeee), 17.6× and 58 of 61 in round 2 (38359a5), 14.3× and 57 of 61 here. The ratio swings by about a quarter between pairs; the reads-only denominator is only about 5 queries per second, so a small absolute change moves it, but I did not isolate that.

**The cache effect.** On a freshly cleared cache, the 145 distinct reads take a median of **6.3–6.5 ms cold and 4.4–4.5 ms warm** in three runs, each after its own reseed (`results/repeatability/cache-20261129T161055Z/repeatability.md`; runs `results/cache/20261129T161057Z-repeat-20261129T161055Z-1` to `-3`, host load at start 3.82, 3.91 and 3.92, none flagged noisy; peak load is n/a because these 5-second runs have no host samples). That is 1.40–1.45× faster, saving about 1.8–2.0 ms per request (medians from each run's `summary.json`: cold 6.363, 6.322, 6.478 ms; warm 4.448, 4.520, 4.472 ms). The cold-phase read p50 across the three runs has a coefficient of variation of 1.6% (cold p95 7.7–8.0 ms). The cold pass is asserted, not assumed: a check (`checks{phase:verdict}`) requires cold reads to be slower than warm ones key by key, and it passed in all three runs. The counts are recorded as metrics in each `summary.json` (`cache_keys_cold_slower` / `cache_keys_total`): **144 of 145, 145 of 145 and 145 of 145 keys** (the one other key, in the first run, was not slower cold: that entry was probably already warm). Most of a request is Laravel starting up, not the query that the cache saves. Every catalogue read carries `Cache-Control: max-age=120, public` and an ETag. A revalidation with `If-None-Match` gets 304 with no body, but takes **4.5 ms (medians 4.466, 4.458, 4.530), no faster than a warm read**. That fits the API building the full response before comparing ETags, but I did not measure that separately: it is an inference. By HTTP semantics `max-age=120` lets a browser or CDN skip the request for two minutes and a revalidation saves bandwidth, not server time; this lab did not measure a browser or CDN. k6 has no HTTP cache, so every scenario here is the worst case: no client-side caching at all.

**Repeatability.** Three average runs on a quiet host (load at start 3.69, 2.68, 3.01, peaks 3.91, 3.65, 5.85; none flagged noisy, none left out), steady phase (`results/repeatability/average-20261129T161114Z/repeatability.md`): read p95 mean **8.4 ms**, standard deviation 0.2 ms, coefficient of variation **1.8%**, range 8.3–8.6 ms; p99 mean 10.5 ms (CV 3.1%); throughput 96.4 req/s (CV 0.2%). The round-0 set had one run invalidated by a neighbour job (host load 3.7 → 65.8, read p95 465 ms); it is kept as history in `results/average/20261129T015518Z-repeat-20261129T014148Z-3` (see "What broke").

**What to investigate next.**
- Raise `pm.max_children` and repeat the breakpoint. If the ceiling moves with the worker count, the pool is confirmed as the bottleneck. If it doesn't, the next limit is CPU. Run k6 on a second machine, to tell an API ceiling from a k6 one.
- Run the API-09 experiment on a larger catalogue and with more frequent writes, to find where the 14–19× query amplification turns into latency.
- Rerun API-09 against a Redis-backed build, where `Cache::tags()` works and the flush should only touch product keys.

## What broke

- **A business rule looked like a load error.** The first average run had 24 unexpected 400s on cart quantity changes. The error counter tags every unexpected answer with its route and status, which showed they all came from one call. Toolshop allows only one "Thor Hammer" per cart, and the journey set the quantity of a random product to 2. The product is now listed as single-unit in `data/catalogue.json` and left out of the cart picks. A retry or a looser error threshold would have hidden it.
- **My setup warmed the cache it was about to measure cold.** The first cache run read the product list pages in `setup()` to collect product ids, so the "cold" pass found them already cached. Setup now reads through a list key that the passes never touch (`sort=name,asc`).
- **My first capacity number was wrong.** I had set the SLO from intuition (read p95 < 250 ms, before measuring anything; the first breakpoint run to 400 reads/s never broke it, because a quiet read takes about 10 ms), and the SLO is now derived from measured baselines (about 12× the quiet read p95; the write and checkout limits are looser, see the SLO paragraph). Then the next breakpoint run reported a ceiling of 364 reads/s. That run (`results/breakpoint/20261129T000901Z` at commit c45c492; its `timeline.json` there shows `peak_host_load1` 16.61 and a first breach at 363.8 req/s, read p95 371.3 ms) had its host load climb to 16.6 while another job ran, which was under my noisy limit of 20, so it was not flagged. On a quiet host the same test sustained about 1,050 to 1,100 reads/s (`results/breakpoint/20261129T154852Z`; the first quiet-host run, 1,022/s, is `results/breakpoint/20261129T131723Z` at 38359a5). The limit is now 14: above the host-load peak of every unflagged committed run (the round-4 runs 2.9–9.5: breakpoint 9.53, recovery 7.75, spike 6.62; the round-0 probe `results/breakpoint/20261128T234303Z` 12.6) and below the contaminated run (16.61, in git at c45c492). The one committed run above it, `results/average/20261129T015518Z-repeat-20261129T014148Z-3` (65.84), is kept as history because it is the run the limit exists for, and it is flagged noisy.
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
