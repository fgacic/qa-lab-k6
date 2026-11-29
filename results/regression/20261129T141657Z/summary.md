# regression

CI regression: 20 reads/s plus 5 shoppers for 2m; read p95 limit 75 ms (provisional, see lib/profiles.js).

Requests: 2917 (23.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout}` | `p(95)<300` |
| pass | `http_req_duration{kind:write}` | `p(95)<200` |
| pass | `dropped_iterations` | `count<10` |
| pass | `http_req_duration{kind:read}` | `p(95)<75` |
| pass | `http_req_duration{kind:read}` | `p(99)<200` |
| pass | `checks` | `rate>0.99` |
| pass | `unexpected_status` | `rate<0.01` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 11.1 ms | 15.6 ms | 18.3 ms | 288.7 ms |
| kind:checkout | 21.7 ms | 25.2 ms | 25.5 ms | 25.6 ms |
| kind:read | 11.1 ms | 15.5 ms | 16.8 ms | 23.0 ms |
| kind:write | 11.6 ms | 58.8 ms | 75.9 ms | 92.6 ms |
| name:GET /brands | 5.8 ms | 6.5 ms | 6.6 ms | 6.6 ms |
| name:GET /categories/tree | 8.0 ms | 13.0 ms | 14.0 ms | 14.7 ms |
| name:GET /products?filter | 11.3 ms | 15.8 ms | 17.4 ms | 21.1 ms |
| name:GET /products | 11.8 ms | 15.8 ms | 16.4 ms | 17.9 ms |
| name:GET /products/{id} | 11.2 ms | 15.4 ms | 16.8 ms | 19.0 ms |
| name:GET /products/{id}/related | 11.7 ms | 15.9 ms | 17.9 ms | 20.6 ms |
| name:GET /products/search | 11.0 ms | 15.0 ms | 15.7 ms | 20.6 ms |
| name:GET /users/me | 8.6 ms | 9.5 ms | 9.5 ms | 9.5 ms |
| name:POST /carts | 10.0 ms | 14.0 ms | 14.5 ms | 14.6 ms |
| name:POST /carts/{id} | 12.2 ms | 17.1 ms | 18.3 ms | 18.7 ms |
| name:POST /invoices | 21.7 ms | 25.2 ms | 25.5 ms | 25.6 ms |
| name:POST /users/login | 61.9 ms | 72.9 ms | 74.3 ms | 74.6 ms |
