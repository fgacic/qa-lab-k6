# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34291 (80.5/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.9 ms | 10.7 ms | 28.6 ms | 568.1 ms |
| kind:checkout,phase:steady | 13.4 ms | 18.0 ms | 24.0 ms | 32.0 ms |
| kind:read,phase:steady | 5.6 ms | 8.8 ms | 10.8 ms | 24.2 ms |
| kind:write,phase:steady | 7.0 ms | 11.2 ms | 57.3 ms | 77.8 ms |
| name:GET /brands | 4.2 ms | 5.8 ms | 7.4 ms | 10.7 ms |
| name:GET /categories/tree | 4.7 ms | 6.8 ms | 8.5 ms | 12.7 ms |
| name:GET /products?filter | 6.0 ms | 9.2 ms | 12.7 ms | 29.6 ms |
| name:GET /products | 6.3 ms | 9.5 ms | 12.4 ms | 28.2 ms |
| name:GET /products/{id} | 6.0 ms | 9.1 ms | 14.6 ms | 26.5 ms |
| name:GET /products/{id}/related | 5.4 ms | 7.9 ms | 11.0 ms | 21.8 ms |
| name:GET /products/search | 5.4 ms | 8.4 ms | 12.4 ms | 28.9 ms |
| name:GET /users/me | 5.8 ms | 8.7 ms | 10.8 ms | 17.9 ms |
| name:POST /carts | 5.7 ms | 8.7 ms | 11.9 ms | 29.5 ms |
| name:POST /carts/{id} | 8.1 ms | 11.8 ms | 15.1 ms | 28.8 ms |
| name:POST /invoices | 13.4 ms | 19.0 ms | 28.9 ms | 36.3 ms |
| name:POST /users/login | 57.7 ms | 74.3 ms | 81.3 ms | 91.5 ms |
