# breakpoint

Breakpoint: reads ramped from 50 to 1200/s (+25 every 20 s), aborted when p95 > 100 ms or errors > 5%.

Requests: 450436 (556.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `unexpected_status` | `rate<0.05` |
| **FAIL** | `dropped_iterations` | `count<10` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.1 ms | 8.3 ms | 23.1 ms | 101.1 ms |
| kind:read | 5.1 ms | 8.3 ms | 23.1 ms | 101.1 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.2 ms | 7.4 ms | 21.4 ms | 74.0 ms |
| name:GET /products?filter | 5.1 ms | 8.4 ms | 23.5 ms | 101.1 ms |
| name:GET /products | 5.3 ms | 8.6 ms | 23.6 ms | 94.5 ms |
| name:GET /products/{id} | 4.9 ms | 8.2 ms | 23.0 ms | 96.6 ms |
| name:GET /products/{id}/related | 4.9 ms | 8.1 ms | 23.1 ms | 97.5 ms |
| name:GET /products/search | 4.9 ms | 8.2 ms | 22.5 ms | 92.6 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
