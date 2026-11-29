# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 33905 (84.7/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `checks` | `rate>0.99` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 8.0 ms | 14.3 ms | 26.0 ms | 402.2 ms |
| kind:checkout,phase:steady | 18.4 ms | 24.9 ms | 28.8 ms | 55.0 ms |
| kind:read,phase:steady | 7.7 ms | 12.4 ms | 16.0 ms | 64.9 ms |
| kind:write,phase:steady | 10.0 ms | 16.4 ms | 62.5 ms | 99.9 ms |
| name:GET /brands | 6.2 ms | 8.7 ms | 12.5 ms | 64.9 ms |
| name:GET /categories/tree | 6.5 ms | 9.3 ms | 13.1 ms | 33.3 ms |
| name:GET /products?filter | 8.1 ms | 11.3 ms | 16.5 ms | 62.1 ms |
| name:GET /products | 8.3 ms | 11.2 ms | 19.9 ms | 39.9 ms |
| name:GET /products/{id} | 7.9 ms | 11.6 ms | 16.2 ms | 30.2 ms |
| name:GET /products/{id}/related | 7.3 ms | 11.1 ms | 15.2 ms | 40.3 ms |
| name:GET /products/search | 7.3 ms | 10.1 ms | 16.7 ms | 43.3 ms |
| name:GET /users/me | 7.6 ms | 9.9 ms | 13.8 ms | 33.6 ms |
| name:POST /carts | 7.9 ms | 10.6 ms | 14.8 ms | 31.4 ms |
| name:POST /carts/{id} | 11.4 ms | 16.2 ms | 21.5 ms | 73.1 ms |
| name:POST /invoices | 18.5 ms | 25.4 ms | 31.6 ms | 55.0 ms |
| name:POST /users/login | 62.3 ms | 68.2 ms | 79.8 ms | 99.9 ms |
