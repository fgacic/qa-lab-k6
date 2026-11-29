# regression

CI regression: 20 reads/s plus 5 shoppers for 2m; SLO with 3× headroom.

Requests: 2918 (22.8/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write}` | `p(95)<900` |
| pass | `unexpected_status` | `rate<0.01` |
| pass | `dropped_iterations` | `count<10` |
| pass | `http_req_duration{kind:read}` | `p(95)<300` |
| pass | `http_req_duration{kind:read}` | `p(99)<750` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<1500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 11.7 ms | 16.0 ms | 19.3 ms | 253.8 ms |
| kind:checkout | 23.2 ms | 26.9 ms | 28.1 ms | 28.4 ms |
| kind:read | 11.7 ms | 15.8 ms | 17.9 ms | 36.7 ms |
| kind:write | 12.1 ms | 50.1 ms | 76.6 ms | 80.8 ms |
| name:GET /brands | 6.6 ms | 8.4 ms | 9.1 ms | 9.5 ms |
| name:GET /categories/tree | 9.2 ms | 13.7 ms | 15.1 ms | 16.4 ms |
| name:GET /products?filter | 11.9 ms | 16.1 ms | 18.5 ms | 36.7 ms |
| name:GET /products | 12.3 ms | 16.0 ms | 17.0 ms | 24.0 ms |
| name:GET /products/{id} | 11.8 ms | 15.7 ms | 17.5 ms | 19.6 ms |
| name:GET /products/{id}/related | 11.4 ms | 16.3 ms | 19.2 ms | 24.6 ms |
| name:GET /products/search | 11.5 ms | 15.4 ms | 18.2 ms | 20.3 ms |
| name:GET /users/me | 10.6 ms | 12.4 ms | 12.7 ms | 12.8 ms |
| name:POST /carts | 10.7 ms | 13.5 ms | 16.2 ms | 16.9 ms |
| name:POST /carts/{id} | 13.0 ms | 17.9 ms | 22.5 ms | 24.7 ms |
| name:POST /invoices | 23.2 ms | 26.9 ms | 28.1 ms | 28.4 ms |
| name:POST /users/login | 61.8 ms | 74.3 ms | 75.5 ms | 75.8 ms |
