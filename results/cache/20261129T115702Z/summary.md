# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 441 (174.5/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `checks{phase:revalidated}` | `rate==1` |
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `http_req_duration{phase:warm}` | `p(95)<100` |
| pass | `http_req_duration{phase:revalidated}` | `p(95)<100` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.0 ms | 7.8 ms | 8.7 ms | 19.0 ms |
| phase:cold | 6.8 ms | 8.3 ms | 8.8 ms | 9.6 ms |
| phase:revalidated | 4.7 ms | 5.7 ms | 6.2 ms | 6.4 ms |
| phase:warm | 4.7 ms | 5.5 ms | 5.9 ms | 8.3 ms |
