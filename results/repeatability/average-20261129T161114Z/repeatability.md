# Repeatability: 3 runs (3 clean), phase "steady"

| run | host load at start / peak | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s | unexpected |
|---|---|---|---|---|---|---|
| `results/average/20261129T161116Z-repeat-20261129T161114Z-1` | 3.69 / 3.91 | 5.4 | 8.4 | 10.4 | 96.1 | 0 |
| `results/average/20261129T161802Z-repeat-20261129T161114Z-2` | 2.68 / 3.65 | 5.4 | 8.6 | 10.9 | 96.5 | 0 |
| `results/average/20261129T162446Z-repeat-20261129T161114Z-3` | 3.01 / 5.85 | 5.3 | 8.3 | 10.3 | 96.5 | 0 |

| across the 3 clean runs | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s |
|---|---|---|---|---|
| mean | 5.4 | 8.4 | 10.5 | 96.4 |
| standard deviation | 0.1 | 0.2 | 0.3 | 0.2 |
| coefficient of variation | 1.1% | 1.8% | 3.1% | 0.2% |
| range (min–max) | 5.3–5.4 | 8.3–8.6 | 10.3–10.9 | 96.1–96.5 |
