# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 441 (184.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `http_req_duration{phase:warm}` | `p(95)<100` |
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `http_req_duration{phase:revalidated}` | `p(95)<100` |
| pass | `checks{phase:revalidated}` | `rate==1` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.8 ms | 7.0 ms | 8.6 ms | 18.5 ms |
| phase:cold | 6.2 ms | 7.6 ms | 8.5 ms | 9.0 ms |
| phase:revalidated | 4.5 ms | 5.4 ms | 5.6 ms | 5.9 ms |
| phase:warm | 4.6 ms | 5.2 ms | 6.1 ms | 6.5 ms |

| recorded evidence | value |
|---|---|
| `cache_keys_total` | 145 |
| `cache_keys_cold_slower` | 143 |
| `cache_median_warm_ms` | 4.611 |
| `cache_median_cold_ms` | 6.155 |
| `cache_median_revalidated_ms` | 4.494 |
