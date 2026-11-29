# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 441 (181.7/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `checks{phase:revalidated}` | `rate==1` |
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `http_req_duration{phase:revalidated}` | `p(95)<100` |
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `http_req_duration{phase:warm}` | `p(95)<100` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.8 ms | 7.4 ms | 8.3 ms | 21.3 ms |
| phase:cold | 6.5 ms | 7.9 ms | 8.8 ms | 9.8 ms |
| phase:revalidated | 4.5 ms | 5.7 ms | 6.3 ms | 7.4 ms |
| phase:warm | 4.5 ms | 5.1 ms | 5.5 ms | 5.6 ms |

| recorded evidence | value |
|---|---|
| `cache_median_revalidated_ms` | 4.53 |
| `cache_median_cold_ms` | 6.478 |
| `cache_median_warm_ms` | 4.472 |
| `cache_keys_total` | 145 |
| `cache_keys_cold_slower` | 145 |
