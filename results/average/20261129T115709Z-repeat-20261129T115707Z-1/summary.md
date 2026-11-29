# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34142 (80.3/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.9 ms | 10.6 ms | 27.5 ms | 1254.3 ms |
| kind:checkout,phase:steady | 13.2 ms | 17.7 ms | 20.6 ms | 26.6 ms |
| kind:read,phase:steady | 5.6 ms | 8.8 ms | 11.0 ms | 22.5 ms |
| kind:write,phase:steady | 7.1 ms | 11.3 ms | 57.6 ms | 71.0 ms |
| name:GET /brands | 4.2 ms | 5.8 ms | 7.3 ms | 16.0 ms |
| name:GET /categories/tree | 4.7 ms | 6.8 ms | 8.8 ms | 15.2 ms |
| name:GET /products?filter | 6.1 ms | 9.4 ms | 13.5 ms | 29.3 ms |
| name:GET /products | 6.3 ms | 9.4 ms | 14.0 ms | 23.9 ms |
| name:GET /products/{id} | 6.0 ms | 9.1 ms | 13.9 ms | 28.4 ms |
| name:GET /products/{id}/related | 5.4 ms | 8.1 ms | 11.3 ms | 14.9 ms |
| name:GET /products/search | 5.5 ms | 8.2 ms | 11.2 ms | 25.7 ms |
| name:GET /users/me | 5.8 ms | 8.3 ms | 10.6 ms | 22.5 ms |
| name:POST /carts | 5.8 ms | 8.5 ms | 11.0 ms | 21.3 ms |
| name:POST /carts/{id} | 8.1 ms | 11.8 ms | 16.1 ms | 39.8 ms |
| name:POST /invoices | 13.2 ms | 18.4 ms | 22.9 ms | 44.0 ms |
| name:POST /users/login | 57.1 ms | 68.0 ms | 73.3 ms | 90.7 ms |
