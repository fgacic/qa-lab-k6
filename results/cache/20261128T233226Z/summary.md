# cache

Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.

Requests: 447 (146.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks{phase:warm}` | `rate==1` |
| pass | `http_req_duration{phase:warm}` | `p(95)<250` |
| pass | `http_req_duration{phase:revalidated}` | `p(95)<250` |
| pass | `checks{phase:verdict}` | `rate==1` |
| pass | `checks{phase:cold}` | `rate==1` |
| pass | `checks{phase:revalidated}` | `rate==1` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 6.0 ms | 9.3 ms | 10.9 ms | 20.6 ms |
| phase:cold | 8.1 ms | 9.8 ms | 15.3 ms | 20.6 ms |
| phase:revalidated | 5.7 ms | 6.5 ms | 6.9 ms | 8.3 ms |
| phase:warm | 5.6 ms | 6.6 ms | 6.8 ms | 6.8 ms |
