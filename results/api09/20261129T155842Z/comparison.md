# API-09 experiment: reads with and without product writes

Runs: `results/cache-flush/20261129T155844Z-reads-only-20261129T155842Z` (reads only) and `results/cache-flush/20261129T160449Z-with-writes-20261129T155842Z` (with writes), 2026-11-29, local machine,
local laptop; host load at start 3.27 and 2.9. Measured phase only (after the warm-up).

| measured phase | reads only | with writes | change |
|---|---|---|---|
| reads | 36001 | 35995 | |
| product writes | 0 | 21 | |
| read p50 (ms) | 4.8 | 4.8 | 1.00× |
| read p95 (ms) | 5.7 | 6.6 | 1.17× |
| read p99 (ms) | 6.6 | 7.8 | 1.18× |
| read max (ms) | 17.0 | 162.2 | 9.52× |
| API CPU (% of a core) | 49.1 | 50.2 | 1.02× |
| DB CPU (% of a core) | 0.3 | 0.9 | 2.56× |
| DB queries per second | 4.8 | 68.9 | 14.30× |
| cache entries (mean) | 151 | 122 | 0.81× |
| cache entries (lowest sample) | 151 | 40 | |
| signed-out token accepted (API-43) | 0 of 61 | 57 of 61 | |
| unexpected answers | none | none | |

Inside the with-writes run, reads that ended within 3 s of a write against all other reads:

| with-writes run | reads | p50 (ms) | p95 (ms) | p99 (ms) | max (ms) |
|---|---|---|---|---|---|
| within 3 s after a write | 7219 | 5.0 | 7.5 | 8.9 | 161.4 |
| all other reads | 28776 | 4.8 | 5.9 | 7.0 | 162.2 |
