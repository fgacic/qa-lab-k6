# Review score history

Each round is scored by a new reviewer with the fixed rubrics in [RUBRIC.md](RUBRIC.md). Goal: both scores at least 9.5 in the same round.

| Round | Commit reviewed | Score 1 (script quality) | Score 2 (coverage) | Report | What the round changed |
|---|---|---|---|---|---|
| 1 | `3632fea` | 9.45 | 9.44 (17.0 of 18) | [round-1.md](round-1.md) | Round 0 build: stack, 10 scenarios, server sampling, API-09 and cache experiments, CI, README draft |
| 2 | `8740a51` | 8.00 | 8.89 (16 of 18) | [round-2.md](round-2.md) | Round 1: named constants, stress at 450, one account per VU, provenance in meta.json, README claims corrected, CI trend; every scenario rerun on a quiet host. The quiet breakpoint reached ~1,040 reads/s, so the 364/s ceiling the profiles were sized from was wrong: scores fell where scripts and comments still relied on it |
| 3 | `05d7285` | 8.93 | 9.72 (17.5 of 18) | [round-3.md](round-3.md) | Round 2: breakpoint pre-allocates VUs and stops on latency (crossed at ~1,022 reads/s), spike to 1000 shoppers, API-09 known-defect pins, cache cold-pass assertion and 3-run spread, account pool capped, profiles and comments recalibrated; targeted gate (breakpoint, recovery, spike, API-09, cache, smoke, regression) |
| 4 | `c45f1e4` | 9.09 | 9.72 (17.5 of 18) | [round-4.md](round-4.md) | Round 3: BASE_URL guard rewritten (43 hostile URLs refused), named journey constants, held spike baseline, explicit provisional CI limits, cache verdict as metrics; targeted gate (smoke, regression, stress, spike, cache ×3) |
| 5 | `efaaed2` | **9.60** | **10.00** (18 of 18) | [round-5.md](round-5.md) | Round 4: one account per VU (batched registration), soak drift gate, stress held to the plain SLO, regression warm-up, recovery only after a confirmed overload, all routes tracked, guard test in CI; full gate on one commit (d1712a4). Both scores at least 9.5: stop |
