# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34299 (85.2/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.7 ms | 10.2 ms | 51.6 ms | 579.0 ms |
| kind:checkout,phase:steady | 13.1 ms | 17.3 ms | 20.2 ms | 27.7 ms |
| kind:read,phase:steady | 5.4 ms | 8.4 ms | 10.6 ms | 79.4 ms |
| kind:write,phase:steady | 6.8 ms | 10.8 ms | 57.3 ms | 78.2 ms |
| name:DELETE /carts/{id}/product/{id} | 7.0 ms | 10.2 ms | 13.6 ms | 69.4 ms |
| name:GET /brands | 4.1 ms | 5.7 ms | 7.2 ms | 20.1 ms |
| name:GET /carts/{id} | 5.7 ms | 8.1 ms | 10.3 ms | 26.0 ms |
| name:GET /categories/tree | 4.5 ms | 6.7 ms | 8.8 ms | 34.6 ms |
| name:GET /favorites | 5.4 ms | 7.2 ms | 8.8 ms | 36.6 ms |
| name:GET /invoices | 8.6 ms | 12.0 ms | 15.3 ms | 51.6 ms |
| name:GET /invoices/{id} | 8.6 ms | 11.2 ms | 13.1 ms | 15.7 ms |
| name:GET /products?filter | 5.9 ms | 8.7 ms | 13.5 ms | 79.4 ms |
| name:GET /products | 6.1 ms | 8.9 ms | 12.7 ms | 66.7 ms |
| name:GET /products/{id} | 5.7 ms | 9.0 ms | 14.1 ms | 74.2 ms |
| name:GET /products/{id}/related | 5.2 ms | 7.8 ms | 10.3 ms | 32.8 ms |
| name:GET /products/search | 5.2 ms | 8.0 ms | 12.4 ms | 65.3 ms |
| name:GET /users/me | 5.5 ms | 7.9 ms | 9.3 ms | 15.3 ms |
| name:POST /carts | 5.5 ms | 8.3 ms | 13.1 ms | 25.5 ms |
| name:POST /carts/{id} | 7.8 ms | 11.3 ms | 14.2 ms | 30.5 ms |
| name:POST /invoices | 13.2 ms | 18.3 ms | 21.4 ms | 27.7 ms |
| name:POST /users/login | 56.9 ms | 72.6 ms | 85.1 ms | 91.9 ms |
| name:PUT /carts/{id}/product/quantity | 6.0 ms | 8.4 ms | 10.0 ms | 12.6 ms |
