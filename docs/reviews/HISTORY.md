# Review score history

Each round is scored by a new reviewer with the fixed rubrics in [RUBRIC.md](RUBRIC.md). Goal: both scores at least 9.5 in the same round.

| Round | Commit reviewed | Score 1 (script quality) | Score 2 (coverage) | Report | What the round changed |
|---|---|---|---|---|---|
| 1 | `bd50ea3` | 9.45 | 9.44 (17.0 of 18) | [round-1.md](round-1.md) | Round 0 build: stack, 10 scenarios, server sampling, API-09 and cache experiments, CI, README draft |
| 2 | `af0fa5e` | 8.00 | 8.89 (16 of 18) | [round-2.md](round-2.md) | Round 1: named constants, stress at 450, one account per VU, provenance in meta.json, README claims corrected, CI trend; every scenario rerun on a quiet host. The quiet breakpoint reached ~1,040 reads/s, so the 364/s ceiling the profiles were sized from was wrong: scores fell where scripts and comments still relied on it |
