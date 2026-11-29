# regression

CI regression: 20 reads/s plus 5 shoppers for 2m after a 30s warm-up (not judged); read p95 limit 75 ms (provisional, see lib/profiles.js).

Requests: 3692 (23.7/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<200` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<75` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<200` |
| pass | `checks` | `rate>0.99` |
| pass | `dropped_iterations` | `count<10` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 10.8 ms | 15.5 ms | 18.5 ms | 535.3 ms |
| kind:checkout,phase:steady | 20.2 ms | 23.4 ms | 23.8 ms | 23.8 ms |
| kind:read,phase:steady | 10.6 ms | 15.2 ms | 16.6 ms | 21.3 ms |
| kind:write,phase:steady | 11.2 ms | 16.5 ms | 51.5 ms | 76.9 ms |
| name:DELETE /carts/{id}/product/{id} | 12.3 ms | 15.4 ms | 22.2 ms | 24.7 ms |
| name:GET /brands | 5.5 ms | 6.9 ms | 7.3 ms | 7.6 ms |
| name:GET /carts/{id} | 8.7 ms | 10.7 ms | 11.7 ms | 11.9 ms |
| name:GET /categories/tree | 8.3 ms | 13.4 ms | 13.8 ms | 15.1 ms |
| name:GET /favorites | 7.5 ms | 8.7 ms | 9.8 ms | 10.1 ms |
| name:GET /invoices | 13.9 ms | 18.7 ms | 19.5 ms | 19.7 ms |
| name:GET /invoices/{id} | 11.0 ms | 12.3 ms | 12.9 ms | 13.1 ms |
| name:GET /products?filter | 11.0 ms | 15.4 ms | 16.6 ms | 20.5 ms |
| name:GET /products | 11.3 ms | 15.7 ms | 17.3 ms | 21.3 ms |
| name:GET /products/{id} | 10.8 ms | 15.1 ms | 17.0 ms | 20.7 ms |
| name:GET /products/{id}/related | 10.4 ms | 15.4 ms | 18.0 ms | 19.8 ms |
| name:GET /products/search | 10.2 ms | 14.8 ms | 16.5 ms | 18.1 ms |
| name:GET /users/me | 9.4 ms | 15.3 ms | 15.9 ms | 16.0 ms |
| name:POST /carts | 10.3 ms | 14.2 ms | 14.8 ms | 15.0 ms |
| name:POST /carts/{id} | 11.9 ms | 16.8 ms | 26.9 ms | 28.4 ms |
| name:POST /invoices | 20.0 ms | 23.3 ms | 23.7 ms | 23.8 ms |
| name:POST /users/login | 72.0 ms | 76.4 ms | 76.8 ms | 76.9 ms |
| name:PUT /carts/{id}/product/quantity | 9.1 ms | 11.9 ms | 13.4 ms | 13.4 ms |
