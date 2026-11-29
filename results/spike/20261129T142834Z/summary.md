# spike

Spike: average → 1000 shoppers (~8×) in 10 s and back; read p95 limit 500 ms during the surge, the recovered phase must meet the plain SLO.

Requests: 84205 (194.2/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:spike}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:checkout,phase:recovered}` | `p(95)<500` |
| pass | `http_req_duration{kind:read,phase:baseline}` | `p(95)<100` |
| pass | `http_req_duration{kind:write,phase:recovered}` | `p(95)<300` |
| pass | `unexpected_status{phase:spike}` | `rate<0.05` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<250` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 7.4 ms | 78.1 ms | 212.7 ms | 523.8 ms |
| kind:checkout,phase:recovered | 12.9 ms | 17.1 ms | 20.4 ms | 22.7 ms |
| kind:read,phase:baseline | 5.3 ms | 8.1 ms | 10.4 ms | 20.0 ms |
| kind:read,phase:recovered | 5.3 ms | 8.7 ms | 11.1 ms | 29.7 ms |
| kind:read,phase:spike | 9.9 ms | 89.6 ms | 210.8 ms | 243.5 ms |
| kind:write,phase:recovered | 6.8 ms | 11.4 ms | 58.0 ms | 69.5 ms |
| name:GET /brands | 5.3 ms | 66.0 ms | 182.8 ms | 241.9 ms |
| name:GET /categories/tree | 6.0 ms | 69.5 ms | 186.7 ms | 239.6 ms |
| name:GET /products?filter | 6.8 ms | 67.0 ms | 181.7 ms | 241.8 ms |
| name:GET /products | 7.2 ms | 70.0 ms | 187.1 ms | 241.3 ms |
| name:GET /products/{id} | 6.8 ms | 75.6 ms | 182.6 ms | 242.5 ms |
| name:GET /products/{id}/related | 6.6 ms | 73.7 ms | 179.8 ms | 240.5 ms |
| name:GET /products/search | 6.3 ms | 76.6 ms | 196.8 ms | 240.6 ms |
| name:GET /users/me | 6.9 ms | 84.2 ms | 213.6 ms | 240.3 ms |
| name:POST /carts | 6.6 ms | 79.4 ms | 208.9 ms | 239.2 ms |
| name:POST /carts/{id} | 9.6 ms | 77.3 ms | 203.1 ms | 247.3 ms |
| name:POST /invoices | 14.8 ms | 68.0 ms | 166.2 ms | 250.7 ms |
| name:POST /users/login | 61.7 ms | 204.1 ms | 275.4 ms | 294.4 ms |
