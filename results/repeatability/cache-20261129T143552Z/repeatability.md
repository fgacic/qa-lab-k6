# Repeatability: 3 runs (3 clean), phase "cold"

| run | host load at start / peak | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s | unexpected |
|---|---|---|---|---|---|---|
| `results/cache/20261129T143554Z-repeat-20261129T143552Z-1` | 2.75 / – (no samples) | 6.4 | 8.2 | 8.9 | 29.0 | 0 |
| `results/cache/20261129T143600Z-repeat-20261129T143552Z-2` | 2.93 / – (no samples) | 6.2 | 7.6 | 8.6 | 29.0 | 0 |
| `results/cache/20261129T143606Z-repeat-20261129T143552Z-3` | 2.78 / – (no samples) | 6.3 | 7.4 | 8.6 | 29.0 | 0 |

| across the 3 clean runs | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s |
|---|---|---|---|---|
| mean | 6.3 | 7.7 | 8.7 | 29.0 |
| standard deviation | 0.1 | 0.4 | 0.2 | 0.0 |
| coefficient of variation | 1.6% | 5.4% | 2.0% | 0.0% |
| range (min–max) | 6.2–6.4 | 7.4–8.2 | 8.6–8.9 | 29.0–29.0 |
