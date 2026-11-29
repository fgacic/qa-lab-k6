# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 441 (177.3/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{phase:revalidated}` | `p(95)<100` |
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `checks{phase:revalidated}` | `rate==1` |
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `http_req_duration{phase:warm}` | `p(95)<100` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.9 ms | 7.3 ms | 8.8 ms | 20.3 ms |
| phase:cold | 6.6 ms | 7.7 ms | 8.9 ms | 9.1 ms |
| phase:revalidated | 4.6 ms | 5.6 ms | 6.2 ms | 8.8 ms |
| phase:warm | 4.6 ms | 5.4 ms | 6.3 ms | 19.5 ms |
