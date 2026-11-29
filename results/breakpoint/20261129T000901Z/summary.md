# breakpoint

Breakpoint: reads ramped from 50 to 1200/s (+25 every 20 s), aborted when p95 > 100 ms or errors > 5%.

Requests: 65096 (227.6/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status` | `rate<0.05` |
| **FAIL** | `http_req_duration{kind:read}` | `p(95)<100` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 10.3 ms | 121.8 ms | 287.0 ms | 444.1 ms |
| kind:read | 10.3 ms | 121.8 ms | 287.0 ms | 444.1 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 9.0 ms | 133.3 ms | 283.4 ms | 433.1 ms |
| name:GET /products?filter | 10.5 ms | 119.1 ms | 285.3 ms | 442.1 ms |
| name:GET /products | 10.9 ms | 122.7 ms | 292.9 ms | 444.1 ms |
| name:GET /products/{id} | 10.1 ms | 122.7 ms | 285.6 ms | 440.3 ms |
| name:GET /products/{id}/related | 10.0 ms | 114.8 ms | 283.8 ms | 438.1 ms |
| name:GET /products/search | 10.2 ms | 123.5 ms | 289.3 ms | 440.8 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
