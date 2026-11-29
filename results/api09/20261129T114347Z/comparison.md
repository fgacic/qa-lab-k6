# API-09 experiment: reads with and without product writes

Runs: `results/cache-flush/20261129T114449Z-reads-only-20261129T114347Z` (reads only) and `results/cache-flush/20261129T115054Z-with-writes-20261129T114347Z` (with writes), 2026-11-29, local machine,
local laptop; host load at start 3.41 and 3.39. Measured phase only (after the warm-up).

| measured phase | reads only | with writes | change |
|---|---|---|---|
| reads | 36001 | 36001 | |
| product writes | 0 | 21 | |
| read p50 (ms) | 5.1 | 5.0 | 1.00× |
| read p95 (ms) | 6.5 | 6.9 | 1.06× |
| read p99 (ms) | 7.9 | 7.9 | 1.00× |
| read max (ms) | 157.2 | 20.9 | 0.13× |
| API CPU (% of a core) | 53.6 | 53.0 | 0.99× |
| DB CPU (% of a core) | 0.4 | 1.1 | 2.93× |
| DB queries per second | 4.0 | 76.4 | 19.24× |
| cache entries (mean) | 151 | 130 | 0.86× |
| cache entries (lowest sample) | 151 | 77 | |
| signed-out token accepted (API-43) | 0 of 60 | 54 of 61 | |
| unexpected answers | none | none | |

Inside the with-writes run, reads that ended within 3 s of a write against all other reads:

| with-writes run | reads | p50 (ms) | p95 (ms) | p99 (ms) | max (ms) |
|---|---|---|---|---|---|
| within 3 s after a write | 7200 | 5.3 | 7.7 | 8.6 | 15.8 |
| all other reads | 28801 | 5.0 | 6.2 | 7.2 | 20.9 |
