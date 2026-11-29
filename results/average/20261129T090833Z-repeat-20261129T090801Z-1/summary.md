# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34191 (85.5/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 6.4 ms | 11.7 ms | 20.6 ms | 337.6 ms |
| kind:checkout,phase:steady | 13.7 ms | 19.4 ms | 25.8 ms | 32.4 ms |
| kind:read,phase:steady | 6.1 ms | 10.0 ms | 13.1 ms | 56.3 ms |
| kind:write,phase:steady | 7.6 ms | 12.8 ms | 58.3 ms | 68.5 ms |
| name:GET /brands | 4.6 ms | 6.8 ms | 8.9 ms | 56.3 ms |
| name:GET /categories/tree | 5.2 ms | 7.6 ms | 9.6 ms | 29.3 ms |
| name:GET /products?filter | 6.6 ms | 10.0 ms | 15.1 ms | 30.9 ms |
| name:GET /products | 6.9 ms | 10.2 ms | 15.1 ms | 31.1 ms |
| name:GET /products/{id} | 6.5 ms | 9.9 ms | 15.1 ms | 28.2 ms |
| name:GET /products/{id}/related | 5.8 ms | 8.6 ms | 13.2 ms | 20.1 ms |
| name:GET /products/search | 5.9 ms | 9.2 ms | 13.7 ms | 26.3 ms |
| name:GET /users/me | 5.9 ms | 9.5 ms | 11.1 ms | 16.2 ms |
| name:POST /carts | 6.1 ms | 9.4 ms | 12.6 ms | 23.6 ms |
| name:POST /carts/{id} | 8.7 ms | 13.0 ms | 16.6 ms | 32.5 ms |
| name:POST /invoices | 13.9 ms | 20.4 ms | 27.2 ms | 36.4 ms |
| name:POST /users/login | 58.1 ms | 68.6 ms | 88.8 ms | 91.2 ms |
