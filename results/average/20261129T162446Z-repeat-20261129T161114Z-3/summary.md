# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34392 (85.2/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.7 ms | 10.2 ms | 28.8 ms | 654.2 ms |
| kind:checkout,phase:steady | 12.8 ms | 16.3 ms | 19.6 ms | 21.7 ms |
| kind:read,phase:steady | 5.3 ms | 8.3 ms | 10.3 ms | 17.3 ms |
| kind:write,phase:steady | 6.7 ms | 10.7 ms | 57.6 ms | 72.5 ms |
| name:DELETE /carts/{id}/product/{id} | 6.9 ms | 10.4 ms | 13.6 ms | 25.3 ms |
| name:GET /brands | 4.1 ms | 5.5 ms | 7.3 ms | 13.3 ms |
| name:GET /carts/{id} | 5.7 ms | 7.8 ms | 9.5 ms | 13.6 ms |
| name:GET /categories/tree | 4.5 ms | 6.5 ms | 8.4 ms | 14.6 ms |
| name:GET /favorites | 5.4 ms | 7.6 ms | 9.6 ms | 11.3 ms |
| name:GET /invoices | 8.5 ms | 12.6 ms | 15.5 ms | 29.1 ms |
| name:GET /invoices/{id} | 8.5 ms | 10.5 ms | 11.7 ms | 14.4 ms |
| name:GET /products?filter | 5.8 ms | 8.7 ms | 12.9 ms | 29.7 ms |
| name:GET /products | 6.1 ms | 8.9 ms | 12.7 ms | 24.9 ms |
| name:GET /products/{id} | 5.8 ms | 8.7 ms | 13.0 ms | 27.6 ms |
| name:GET /products/{id}/related | 5.2 ms | 7.6 ms | 10.5 ms | 15.6 ms |
| name:GET /products/search | 5.2 ms | 8.0 ms | 11.9 ms | 27.2 ms |
| name:GET /users/me | 5.4 ms | 7.8 ms | 9.0 ms | 19.9 ms |
| name:POST /carts | 5.4 ms | 8.2 ms | 10.4 ms | 22.7 ms |
| name:POST /carts/{id} | 7.7 ms | 11.3 ms | 14.9 ms | 30.4 ms |
| name:POST /invoices | 12.9 ms | 17.1 ms | 20.4 ms | 30.7 ms |
| name:POST /users/login | 57.5 ms | 73.8 ms | 87.3 ms | 90.0 ms |
| name:PUT /carts/{id}/product/quantity | 6.0 ms | 8.4 ms | 10.2 ms | 14.4 ms |
