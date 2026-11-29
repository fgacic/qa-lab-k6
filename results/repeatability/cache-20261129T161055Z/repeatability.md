# Repeatability: 3 runs (3 clean), phase "cold"

| run | host load at start / peak | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s | unexpected |
|---|---|---|---|---|---|---|
| `results/cache/20261129T161057Z-repeat-20261129T161055Z-1` | 3.82 / – (no samples) | 6.4 | 8.0 | 8.5 | 29.0 | 0 |
| `results/cache/20261129T161103Z-repeat-20261129T161055Z-2` | 3.91 / – (no samples) | 6.3 | 7.7 | 8.6 | 29.0 | 0 |
| `results/cache/20261129T161109Z-repeat-20261129T161055Z-3` | 3.92 / – (no samples) | 6.5 | 8.0 | 8.9 | 29.0 | 0 |

| across the 3 clean runs | read p50 (ms) | read p95 (ms) | read p99 (ms) | requests/s |
|---|---|---|---|---|
| mean | 6.4 | 7.9 | 8.7 | 29.0 |
| standard deviation | 0.1 | 0.2 | 0.2 | 0.0 |
| coefficient of variation | 1.6% | 2.2% | 2.4% | 0.0% |
| range (min–max) | 6.3–6.5 | 7.7–8.0 | 8.5–8.9 | 29.0–29.0 |
