# breakpoint

Breakpoint: reads ramped from 10 to 400/s (+10 every 30 s), aborted when p95 > 250 ms or errors > 5%.

Requests: 239845 (205.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status` | `rate<0.05` |
| pass | `http_req_duration{kind:read}` | `p(95)<250` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 7.1 ms | 10.6 ms | 18.0 ms | 250.3 ms |
| kind:read | 7.1 ms | 10.6 ms | 18.0 ms | 250.3 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 6.1 ms | 9.2 ms | 16.7 ms | 232.7 ms |
| name:GET /products?filter | 7.2 ms | 10.8 ms | 19.1 ms | 250.3 ms |
| name:GET /products | 7.5 ms | 11.0 ms | 18.7 ms | 242.2 ms |
| name:GET /products/{id} | 7.0 ms | 10.3 ms | 17.4 ms | 220.5 ms |
| name:GET /products/{id}/related | 6.9 ms | 10.2 ms | 16.9 ms | 209.4 ms |
| name:GET /products/search | 7.0 ms | 10.4 ms | 17.7 ms | 231.3 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
