# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34328 (85.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.7 ms | 10.4 ms | 37.1 ms | 714.4 ms |
| kind:checkout,phase:steady | 13.0 ms | 17.8 ms | 20.8 ms | 24.2 ms |
| kind:read,phase:steady | 5.4 ms | 8.6 ms | 10.9 ms | 24.1 ms |
| kind:write,phase:steady | 6.8 ms | 11.0 ms | 58.1 ms | 76.3 ms |
| name:DELETE /carts/{id}/product/{id} | 7.0 ms | 10.7 ms | 17.5 ms | 27.9 ms |
| name:GET /brands | 4.1 ms | 5.8 ms | 7.3 ms | 12.1 ms |
| name:GET /carts/{id} | 5.7 ms | 8.1 ms | 11.3 ms | 13.8 ms |
| name:GET /categories/tree | 4.5 ms | 6.7 ms | 8.6 ms | 21.3 ms |
| name:GET /favorites | 5.5 ms | 7.6 ms | 9.8 ms | 15.3 ms |
| name:GET /invoices | 8.6 ms | 12.5 ms | 16.5 ms | 28.1 ms |
| name:GET /invoices/{id} | 8.6 ms | 11.1 ms | 12.8 ms | 17.9 ms |
| name:GET /products?filter | 5.9 ms | 8.9 ms | 13.2 ms | 26.5 ms |
| name:GET /products | 6.1 ms | 9.3 ms | 13.5 ms | 24.2 ms |
| name:GET /products/{id} | 5.8 ms | 9.1 ms | 12.6 ms | 28.9 ms |
| name:GET /products/{id}/related | 5.2 ms | 7.9 ms | 9.7 ms | 14.2 ms |
| name:GET /products/search | 5.2 ms | 8.1 ms | 10.9 ms | 27.7 ms |
| name:GET /users/me | 5.5 ms | 7.7 ms | 10.0 ms | 22.9 ms |
| name:POST /carts | 5.5 ms | 8.0 ms | 10.9 ms | 23.7 ms |
| name:POST /carts/{id} | 7.8 ms | 11.6 ms | 15.4 ms | 29.1 ms |
| name:POST /invoices | 13.2 ms | 18.4 ms | 23.8 ms | 38.8 ms |
| name:POST /users/login | 57.5 ms | 73.0 ms | 81.9 ms | 88.6 ms |
| name:PUT /carts/{id}/product/quantity | 6.0 ms | 8.6 ms | 11.5 ms | 14.0 ms |
