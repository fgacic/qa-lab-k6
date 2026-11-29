# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34371 (80.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.9 ms | 10.6 ms | 31.8 ms | 492.9 ms |
| kind:checkout,phase:steady | 13.3 ms | 18.3 ms | 21.5 ms | 52.0 ms |
| kind:read,phase:steady | 5.5 ms | 8.6 ms | 10.6 ms | 33.2 ms |
| kind:write,phase:steady | 7.0 ms | 11.2 ms | 57.0 ms | 76.6 ms |
| name:GET /brands | 4.2 ms | 5.9 ms | 7.4 ms | 14.4 ms |
| name:GET /categories/tree | 4.7 ms | 6.8 ms | 8.9 ms | 14.5 ms |
| name:GET /products?filter | 6.1 ms | 9.0 ms | 12.3 ms | 28.4 ms |
| name:GET /products | 6.3 ms | 9.2 ms | 12.7 ms | 23.6 ms |
| name:GET /products/{id} | 6.0 ms | 9.2 ms | 13.5 ms | 27.1 ms |
| name:GET /products/{id}/related | 5.4 ms | 7.9 ms | 10.5 ms | 13.4 ms |
| name:GET /products/search | 5.4 ms | 8.5 ms | 12.8 ms | 29.7 ms |
| name:GET /users/me | 5.7 ms | 8.1 ms | 10.2 ms | 19.1 ms |
| name:POST /carts | 5.7 ms | 8.4 ms | 13.0 ms | 27.9 ms |
| name:POST /carts/{id} | 8.1 ms | 12.0 ms | 16.0 ms | 28.5 ms |
| name:POST /invoices | 13.6 ms | 19.2 ms | 27.7 ms | 52.0 ms |
| name:POST /users/login | 57.7 ms | 72.3 ms | 87.7 ms | 90.7 ms |
