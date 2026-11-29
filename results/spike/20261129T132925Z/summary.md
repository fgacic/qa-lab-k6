# spike

Spike: average → 1000 shoppers (~8×) in 10 s and back; read p95 limit 500 ms during the surge, the recovered phase must meet the plain SLO.

Requests: 77905 (208.2/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout,phase:recovered}` | `p(95)<500` |
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:baseline}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:spike}` | `p(95)<500` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<250` |
| pass | `unexpected_status{phase:spike}` | `rate<0.05` |
| pass | `http_req_duration{kind:write,phase:recovered}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 9.4 ms | 107.7 ms | 222.0 ms | 385.3 ms |
| kind:checkout,phase:recovered | 13.1 ms | 17.8 ms | 20.7 ms | 22.1 ms |
| kind:read,phase:baseline | 6.1 ms | 11.7 ms | 20.1 ms | 27.7 ms |
| kind:read,phase:recovered | 5.5 ms | 8.8 ms | 11.3 ms | 24.4 ms |
| kind:read,phase:spike | 15.7 ms | 115.4 ms | 217.2 ms | 248.5 ms |
| kind:write,phase:recovered | 7.0 ms | 10.6 ms | 26.5 ms | 70.7 ms |
| name:GET /brands | 7.3 ms | 102.7 ms | 204.2 ms | 248.1 ms |
| name:GET /categories/tree | 7.8 ms | 106.1 ms | 191.1 ms | 246.8 ms |
| name:GET /products?filter | 8.5 ms | 99.2 ms | 188.7 ms | 246.2 ms |
| name:GET /products | 8.9 ms | 106.0 ms | 197.6 ms | 247.8 ms |
| name:GET /products/{id} | 8.3 ms | 98.4 ms | 184.8 ms | 248.2 ms |
| name:GET /products/{id}/related | 8.2 ms | 99.4 ms | 184.6 ms | 245.0 ms |
| name:GET /products/search | 7.8 ms | 106.5 ms | 208.9 ms | 244.1 ms |
| name:GET /users/me | 9.4 ms | 108.6 ms | 209.9 ms | 241.7 ms |
| name:POST /carts | 8.1 ms | 99.0 ms | 188.9 ms | 245.6 ms |
| name:POST /carts/{id} | 11.4 ms | 103.7 ms | 193.2 ms | 250.0 ms |
| name:POST /invoices | 17.0 ms | 119.7 ms | 229.4 ms | 252.8 ms |
| name:POST /users/login | 68.6 ms | 175.7 ms | 274.3 ms | 294.7 ms |
