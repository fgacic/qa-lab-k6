# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34295 (80.4/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 6.0 ms | 11.0 ms | 29.7 ms | 1304.4 ms |
| kind:checkout,phase:steady | 13.6 ms | 18.3 ms | 21.2 ms | 27.0 ms |
| kind:read,phase:steady | 5.6 ms | 8.9 ms | 11.2 ms | 30.3 ms |
| kind:write,phase:steady | 7.2 ms | 11.6 ms | 58.3 ms | 79.4 ms |
| name:GET /brands | 4.3 ms | 6.2 ms | 8.0 ms | 25.2 ms |
| name:GET /categories/tree | 4.8 ms | 7.0 ms | 9.4 ms | 17.8 ms |
| name:GET /products?filter | 6.1 ms | 9.5 ms | 13.8 ms | 29.5 ms |
| name:GET /products | 6.4 ms | 9.6 ms | 13.4 ms | 30.3 ms |
| name:GET /products/{id} | 6.0 ms | 9.4 ms | 13.5 ms | 28.0 ms |
| name:GET /products/{id}/related | 5.4 ms | 8.4 ms | 10.7 ms | 17.6 ms |
| name:GET /products/search | 5.5 ms | 8.5 ms | 12.1 ms | 27.5 ms |
| name:GET /users/me | 5.9 ms | 8.8 ms | 10.8 ms | 17.3 ms |
| name:POST /carts | 5.8 ms | 8.8 ms | 11.5 ms | 21.0 ms |
| name:POST /carts/{id} | 8.3 ms | 12.3 ms | 15.7 ms | 31.9 ms |
| name:POST /invoices | 13.8 ms | 19.6 ms | 28.2 ms | 42.7 ms |
| name:POST /users/login | 57.7 ms | 67.6 ms | 79.1 ms | 92.1 ms |
