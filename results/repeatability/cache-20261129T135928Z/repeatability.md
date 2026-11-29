# Repeatability: 3 runs (3 clean), phase "cold"

| run | host load at start / peak | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s | unexpected |
|---|---|---|---|---|---|---|
| `results/cache/20261129T135930Z-repeat-20261129T135928Z-1` | 4.08 / 0 | 6.6 | 7.7 | 8.9 | 29.0 | 0 |
| `results/cache/20261129T135936Z-repeat-20261129T135928Z-2` | 3.99 / 0 | 6.4 | 7.7 | 8.5 | 29.0 | 0 |
| `results/cache/20261129T135942Z-repeat-20261129T135928Z-3` | 4.23 / 0 | 6.4 | 7.8 | 8.7 | 29.0 | 0 |

| across the 3 clean runs | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s |
|---|---|---|---|---|
| mean | 6.5 | 7.7 | 8.7 | 29.0 |
| standard deviation | 0.1 | 0.1 | 0.2 | 0.0 |
| coefficient of variation | 1.8% | 0.7% | 2.3% | 0.0% |
| range (min–max) | 6.4–6.6 | 7.7–7.8 | 8.5–8.9 | 29.0–29.0 |
