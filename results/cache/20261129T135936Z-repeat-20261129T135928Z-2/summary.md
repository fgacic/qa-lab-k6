# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 441 (183.7/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `checks{phase:revalidated}` | `rate==1` |
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `http_req_duration{phase:revalidated}` | `p(95)<100` |
| pass | `http_req_duration{phase:warm}` | `p(95)<100` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.7 ms | 7.4 ms | 8.3 ms | 22.1 ms |
| phase:cold | 6.4 ms | 7.7 ms | 8.5 ms | 9.5 ms |
| phase:revalidated | 4.4 ms | 5.4 ms | 5.9 ms | 6.3 ms |
| phase:warm | 4.5 ms | 4.9 ms | 5.4 ms | 5.6 ms |
