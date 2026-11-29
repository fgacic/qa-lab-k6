# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 441 (182.8/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `http_req_duration{phase:warm}` | `p(95)<100` |
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `http_req_duration{phase:revalidated}` | `p(95)<100` |
| pass | `checks{phase:revalidated}` | `rate==1` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.7 ms | 7.2 ms | 8.4 ms | 20.4 ms |
| phase:cold | 6.4 ms | 7.8 ms | 8.6 ms | 9.2 ms |
| phase:revalidated | 4.5 ms | 5.4 ms | 5.7 ms | 6.0 ms |
| phase:warm | 4.5 ms | 5.1 ms | 5.8 ms | 6.9 ms |
