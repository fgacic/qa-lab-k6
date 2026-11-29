# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34245 (85.2/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.7 ms | 10.2 ms | 27.2 ms | 634.2 ms |
| kind:checkout,phase:steady | 12.9 ms | 17.1 ms | 23.1 ms | 28.9 ms |
| kind:read,phase:steady | 5.4 ms | 8.4 ms | 10.4 ms | 20.2 ms |
| kind:write,phase:steady | 6.7 ms | 10.8 ms | 57.6 ms | 66.3 ms |
| name:DELETE /carts/{id}/product/{id} | 7.0 ms | 10.0 ms | 13.8 ms | 26.0 ms |
| name:GET /brands | 4.1 ms | 5.6 ms | 7.3 ms | 13.3 ms |
| name:GET /carts/{id} | 5.7 ms | 8.1 ms | 9.9 ms | 13.7 ms |
| name:GET /categories/tree | 4.5 ms | 6.5 ms | 8.8 ms | 12.3 ms |
| name:GET /favorites | 5.5 ms | 7.4 ms | 9.3 ms | 11.9 ms |
| name:GET /invoices | 8.7 ms | 12.4 ms | 14.4 ms | 31.5 ms |
| name:GET /invoices/{id} | 8.5 ms | 11.0 ms | 12.9 ms | 16.2 ms |
| name:GET /products?filter | 5.9 ms | 8.9 ms | 12.5 ms | 30.1 ms |
| name:GET /products | 6.1 ms | 9.1 ms | 13.1 ms | 25.5 ms |
| name:GET /products/{id} | 5.8 ms | 8.9 ms | 13.9 ms | 26.7 ms |
| name:GET /products/{id}/related | 5.2 ms | 7.8 ms | 10.4 ms | 14.4 ms |
| name:GET /products/search | 5.2 ms | 8.0 ms | 12.0 ms | 26.3 ms |
| name:GET /users/me | 5.6 ms | 8.3 ms | 11.9 ms | 22.7 ms |
| name:POST /carts | 5.4 ms | 8.0 ms | 10.4 ms | 24.5 ms |
| name:POST /carts/{id} | 7.7 ms | 11.1 ms | 14.2 ms | 29.3 ms |
| name:POST /invoices | 13.0 ms | 17.9 ms | 24.8 ms | 39.3 ms |
| name:POST /users/login | 57.6 ms | 67.6 ms | 83.6 ms | 91.9 ms |
| name:PUT /carts/{id}/product/quantity | 5.9 ms | 8.1 ms | 10.3 ms | 13.4 ms |
