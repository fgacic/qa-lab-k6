# API-09 experiment: reads with and without product writes

Runs: `results/cache-flush/20261129T134717Z-reads-only-20261129T133543Z` (reads only) and `results/cache-flush/20261129T135322Z-with-writes-20261129T133543Z` (with writes), 2026-11-29, local machine,
local laptop; host load at start 3.56 and 3.88. Measured phase only (after the warm-up).

| measured phase | reads only | with writes | change |
|---|---|---|---|
| reads | 36001 | 36001 | |
| product writes | 0 | 21 | |
| read p50 (ms) | 4.9 | 4.9 | 1.01× |
| read p95 (ms) | 5.7 | 6.7 | 1.16× |
| read p99 (ms) | 6.6 | 7.7 | 1.17× |
| read max (ms) | 23.0 | 19.6 | 0.85× |
| API CPU (% of a core) | 49.2 | 51.0 | 1.04× |
| DB CPU (% of a core) | 0.4 | 1.2 | 3.12× |
| DB queries per second | 4.9 | 86.9 | 17.61× |
| cache entries (mean) | 151 | 126 | 0.83× |
| cache entries (lowest sample) | 151 | 76 | |
| signed-out token accepted (API-43) | 0 of 61 | 58 of 61 | |
| unexpected answers | none | none | |

Inside the with-writes run, reads that ended within 3 s of a write against all other reads:

| with-writes run | reads | p50 (ms) | p95 (ms) | p99 (ms) | max (ms) |
|---|---|---|---|---|---|
| within 3 s after a write | 7200 | 5.1 | 7.5 | 8.4 | 16.2 |
| all other reads | 28801 | 4.9 | 5.9 | 7.0 | 19.6 |
