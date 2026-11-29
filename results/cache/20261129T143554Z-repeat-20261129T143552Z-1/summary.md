# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 441 (183.8/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{phase:revalidated}` | `p(95)<100` |
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `http_req_duration{phase:warm}` | `p(95)<100` |
| pass | `checks{phase:revalidated}` | `rate==1` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.7 ms | 7.5 ms | 8.4 ms | 21.3 ms |
| phase:cold | 6.4 ms | 8.2 ms | 8.7 ms | 9.0 ms |
| phase:revalidated | 4.5 ms | 5.4 ms | 5.7 ms | 5.9 ms |
| phase:warm | 4.5 ms | 5.0 ms | 5.5 ms | 6.3 ms |

| recorded evidence | value |
|---|---|
| `cache_keys_total` | 145 |
| `cache_median_revalidated_ms` | 4.519 |
| `cache_keys_cold_slower` | 144 |
| `cache_median_cold_ms` | 6.376 |
| `cache_median_warm_ms` | 4.459 |
