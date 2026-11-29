# Repeatability: 3 runs (2 clean), phase "steady"

| run | host load at start / peak | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s | unexpected |
|---|---|---|---|---|---|---|
| `results/average/20261129T014150Z-repeat-20261129T014148Z-1` | 3.81 / 4.65 | 6.6 | 10.8 | 14.0 | 96.2 | 1 |
| `results/average/20261129T014834Z-repeat-20261129T014148Z-2` | 3.58 / 7.76 | 5.8 | 9.7 | 13.2 | 96.2 | 1 |
| `results/average/20261129T015518Z-repeat-20261129T014148Z-3` (noisy, left out) | 3.67 / 65.84 | 23.8 | 465.3 | 935.7 | 88.6 | 0 |

| across the 2 clean runs | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s |
|---|---|---|---|---|
| mean | 6.2 | 10.3 | 13.6 | 96.2 |
| standard deviation | 0.6 | 0.8 | 0.6 | 0.0 |
| coefficient of variation | 9.1% | 7.6% | 4.2% | 0.0% |
| range (min–max) | 5.8–6.6 | 9.7–10.8 | 13.2–14.0 | 96.2–96.2 |
