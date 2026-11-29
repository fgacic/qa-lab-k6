# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 441 (148.7/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `http_req_duration{phase:revalidated}` | `p(95)<100` |
| pass | `checks{phase:revalidated}` | `rate==1` |
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `http_req_duration{phase:warm}` | `p(95)<100` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 6.3 ms | 9.2 ms | 10.1 ms | 24.8 ms |
| phase:cold | 7.9 ms | 9.8 ms | 10.3 ms | 11.4 ms |
| phase:revalidated | 5.5 ms | 6.9 ms | 7.7 ms | 8.1 ms |
| phase:warm | 5.5 ms | 6.9 ms | 7.2 ms | 7.6 ms |
