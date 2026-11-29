# regression

CI regression: 20 reads/s plus 5 shoppers for 2m; SLO with 3× headroom.

Requests: 2907 (23.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read}` | `p(95)<300` |
| pass | `http_req_duration{kind:read}` | `p(99)<750` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<1500` |
| pass | `http_req_duration{kind:write}` | `p(95)<900` |
| pass | `dropped_iterations` | `count<10` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 11.6 ms | 16.0 ms | 19.5 ms | 540.7 ms |
| kind:checkout | 19.2 ms | 28.5 ms | 30.5 ms | 31.0 ms |
| kind:read | 11.6 ms | 15.8 ms | 17.7 ms | 36.5 ms |
| kind:write | 11.5 ms | 64.6 ms | 77.8 ms | 89.0 ms |
| name:GET /brands | 6.0 ms | 7.4 ms | 11.8 ms | 13.5 ms |
| name:GET /categories/tree | 9.4 ms | 13.9 ms | 17.3 ms | 21.0 ms |
| name:GET /products?filter | 11.8 ms | 16.1 ms | 18.8 ms | 21.2 ms |
| name:GET /products | 12.3 ms | 16.1 ms | 17.2 ms | 36.5 ms |
| name:GET /products/{id} | 11.7 ms | 15.7 ms | 17.9 ms | 21.6 ms |
| name:GET /products/{id}/related | 11.4 ms | 15.7 ms | 17.3 ms | 24.0 ms |
| name:GET /products/search | 11.5 ms | 15.1 ms | 17.4 ms | 19.9 ms |
| name:GET /users/me | 8.0 ms | 12.0 ms | 13.8 ms | 14.2 ms |
| name:POST /carts | 10.5 ms | 11.3 ms | 11.7 ms | 11.8 ms |
| name:POST /carts/{id} | 12.6 ms | 17.7 ms | 18.0 ms | 18.1 ms |
| name:POST /invoices | 19.2 ms | 28.5 ms | 30.5 ms | 31.0 ms |
| name:POST /users/login | 64.8 ms | 70.9 ms | 71.0 ms | 71.0 ms |
