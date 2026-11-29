# breakpoint

Breakpoint: reads ramped from 100 to 1600/s (+50 every 20 s), aborted when p95 > 100 ms or errors > 5%; dropped iterations (k6 behind) are reported, not a stop condition.

Requests: 271126 (633.3/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| **FAIL** | `http_req_duration{kind:read}` | `p(95)<100` |
| **FAIL** | `dropped_iterations` | `count<10` |
| pass | `unexpected_status` | `rate<0.05` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.0 ms | 101.3 ms | 245.6 ms | 306.3 ms |
| kind:read | 5.0 ms | 101.3 ms | 245.6 ms | 306.3 ms |
| name:GET /categories/tree | 4.2 ms | 102.8 ms | 246.0 ms | 305.6 ms |
| name:GET /products?filter | 5.1 ms | 104.5 ms | 245.6 ms | 306.3 ms |
| name:GET /products | 5.2 ms | 99.5 ms | 245.8 ms | 306.3 ms |
| name:GET /products/{id} | 4.9 ms | 102.0 ms | 245.9 ms | 305.8 ms |
| name:GET /products/{id}/related | 4.8 ms | 101.1 ms | 244.4 ms | 305.9 ms |
| name:GET /products/search | 4.9 ms | 98.9 ms | 245.0 ms | 306.1 ms |
