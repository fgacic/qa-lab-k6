# Repeatability: 3 runs (3 clean), phase "steady"

| run | host load at start / peak | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s | unexpected |
|---|---|---|---|---|---|---|
| `results/average/20261129T115709Z-repeat-20261129T115707Z-1` | 3.44 / 4.78 | 5.6 | 8.8 | 11.0 | 95.8 | 0 |
| `results/average/20261129T122415Z-repeat-20261129T115707Z-2` | 3.65 / 4.25 | 5.6 | 8.9 | 11.2 | 96.0 | 0 |
| `results/average/20261129T123156Z-repeat-20261129T115707Z-3` | 3.72 / 4.68 | 5.5 | 8.6 | 10.6 | 96.5 | 0 |

| across the 3 clean runs | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s |
|---|---|---|---|---|
| mean | 5.6 | 8.8 | 10.9 | 96.1 |
| standard deviation | 0.1 | 0.2 | 0.3 | 0.4 |
| coefficient of variation | 1.0% | 1.7% | 2.8% | 0.4% |
| range (min–max) | 5.5–5.6 | 8.6–8.9 | 10.6–11.2 | 95.8–96.5 |
