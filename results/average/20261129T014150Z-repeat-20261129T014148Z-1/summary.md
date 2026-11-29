# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34191 (85.4/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 7.0 ms | 13.0 ms | 21.5 ms | 361.0 ms |
| kind:checkout,phase:steady | 15.8 ms | 21.8 ms | 25.5 ms | 28.0 ms |
| kind:read,phase:steady | 6.6 ms | 10.8 ms | 14.0 ms | 50.9 ms |
| kind:write,phase:steady | 8.4 ms | 14.2 ms | 60.0 ms | 79.4 ms |
| name:GET /brands | 5.0 ms | 7.4 ms | 10.0 ms | 18.2 ms |
| name:GET /categories/tree | 5.6 ms | 8.4 ms | 11.2 ms | 25.2 ms |
| name:GET /products?filter | 7.2 ms | 10.6 ms | 14.9 ms | 41.2 ms |
| name:GET /products | 7.5 ms | 11.0 ms | 16.2 ms | 32.2 ms |
| name:GET /products/{id} | 7.1 ms | 10.8 ms | 15.4 ms | 27.1 ms |
| name:GET /products/{id}/related | 6.3 ms | 9.7 ms | 12.7 ms | 17.2 ms |
| name:GET /products/search | 6.5 ms | 10.0 ms | 14.5 ms | 44.8 ms |
| name:GET /users/me | 6.8 ms | 10.2 ms | 12.0 ms | 28.6 ms |
| name:POST /carts | 7.1 ms | 10.5 ms | 14.7 ms | 24.0 ms |
| name:POST /carts/{id} | 9.7 ms | 14.7 ms | 18.5 ms | 30.0 ms |
| name:POST /invoices | 16.1 ms | 22.8 ms | 27.4 ms | 37.3 ms |
| name:POST /users/login | 60.0 ms | 72.0 ms | 90.4 ms | 90.6 ms |

| unexpected answers by class | count |
|---|---|
| 4xx | 1 |
