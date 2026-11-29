# API-09 experiment: reads with and without product writes

Runs: `results/cache-flush/20261129T012929Z-reads-only-20261129T012927Z` (reads only) and `results/cache-flush/20261129T013534Z-with-writes-20261129T012927Z` (with writes), 2026-11-29, local machine,
local laptop; host load at start 3.42 and 3.18. Measured phase only (after the warm-up).

| measured phase | reads only | with writes | change |
|---|---|---|---|
| reads | 36001 | 36001 | |
| product writes | 0 | 20 | |
| read p50 (ms) | 5.5 | 5.8 | 1.05× |
| read p95 (ms) | 7.2 | 8.0 | 1.12× |
| read p99 (ms) | 8.0 | 9.4 | 1.18× |
| read max (ms) | 31.6 | 28.5 | 0.90× |
| API CPU (% of a core) | 58.8 | 61.7 | 1.05× |
| DB CPU (% of a core) | 0.4 | 1.2 | 3.36× |
| DB queries per second | 4.7 | 65.3 | 14.01× |
| cache entries (mean) | 151 | 127 | 0.84× |
| cache entries (lowest sample) | 151 | 46 | |
| signed-out token accepted (API-43) | 0 of 61 | 53 of 60 | |
| unexpected answers | none | none | |

Inside the with-writes run, reads that ended within 3 s of a write against all other reads:

| with-writes run | reads | p50 (ms) | p95 (ms) | p99 (ms) | max (ms) |
|---|---|---|---|---|---|
| within 3 s after a write | 7200 | 6.2 | 9.0 | 10.1 | 25.1 |
| all other reads | 28801 | 5.7 | 7.3 | 8.9 | 28.5 |
