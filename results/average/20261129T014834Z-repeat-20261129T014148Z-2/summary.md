# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 34121 (85.4/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 6.3 ms | 11.8 ms | 36.9 ms | 584.5 ms |
| kind:checkout,phase:steady | 13.9 ms | 19.2 ms | 24.6 ms | 355.9 ms |
| kind:read,phase:steady | 5.8 ms | 9.7 ms | 13.2 ms | 554.3 ms |
| kind:write,phase:steady | 7.5 ms | 12.4 ms | 60.7 ms | 584.5 ms |
| name:GET /brands | 4.5 ms | 6.7 ms | 9.1 ms | 117.2 ms |
| name:GET /categories/tree | 5.0 ms | 7.6 ms | 10.3 ms | 238.7 ms |
| name:GET /products?filter | 6.4 ms | 9.9 ms | 15.4 ms | 548.1 ms |
| name:GET /products | 6.7 ms | 10.0 ms | 15.9 ms | 503.9 ms |
| name:GET /products/{id} | 6.4 ms | 10.4 ms | 15.5 ms | 253.4 ms |
| name:GET /products/{id}/related | 5.7 ms | 9.1 ms | 13.3 ms | 213.2 ms |
| name:GET /products/search | 5.7 ms | 9.2 ms | 14.8 ms | 554.3 ms |
| name:GET /users/me | 5.9 ms | 8.9 ms | 10.7 ms | 460.2 ms |
| name:POST /carts | 6.1 ms | 9.7 ms | 16.1 ms | 515.2 ms |
| name:POST /carts/{id} | 8.6 ms | 13.1 ms | 19.3 ms | 457.7 ms |
| name:POST /invoices | 14.3 ms | 20.3 ms | 25.5 ms | 355.9 ms |
| name:POST /users/login | 59.3 ms | 71.4 ms | 87.8 ms | 89.3 ms |

| unexpected answers by class | count |
|---|---|
| 4xx | 1 |
