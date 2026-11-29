# spike

Spike: average → 1000 shoppers (~8×) in 10 s and back; read p95 limit 500 ms during the surge, the recovered phase must meet the plain SLO.

Requests: 85774 (202.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<250` |
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `unexpected_status{phase:spike}` | `rate<0.05` |
| pass | `http_req_duration{kind:read,phase:spike}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:baseline}` | `p(95)<100` |
| pass | `http_req_duration{kind:write,phase:recovered}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout,phase:recovered}` | `p(95)<500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 7.4 ms | 82.3 ms | 247.0 ms | 1528.5 ms |
| kind:checkout,phase:recovered | 12.7 ms | 17.3 ms | 21.7 ms | 22.8 ms |
| kind:read,phase:baseline | 5.3 ms | 8.2 ms | 10.3 ms | 46.0 ms |
| kind:read,phase:recovered | 5.3 ms | 8.5 ms | 10.8 ms | 27.7 ms |
| kind:read,phase:spike | 9.8 ms | 85.7 ms | 144.2 ms | 223.5 ms |
| kind:write,phase:recovered | 6.7 ms | 11.4 ms | 58.5 ms | 71.2 ms |
| name:DELETE /carts/{id}/product/{id} | 7.8 ms | 62.3 ms | 130.8 ms | 205.6 ms |
| name:GET /brands | 5.1 ms | 65.0 ms | 132.8 ms | 220.2 ms |
| name:GET /carts/{id} | 7.0 ms | 63.8 ms | 116.8 ms | 221.1 ms |
| name:GET /categories/tree | 5.8 ms | 66.3 ms | 134.2 ms | 220.2 ms |
| name:GET /favorites | 6.7 ms | 72.5 ms | 136.9 ms | 218.3 ms |
| name:GET /invoices | 9.3 ms | 74.8 ms | 140.8 ms | 214.3 ms |
| name:GET /invoices/{id} | 10.6 ms | 72.3 ms | 136.5 ms | 210.4 ms |
| name:GET /products?filter | 6.7 ms | 64.7 ms | 135.7 ms | 223.5 ms |
| name:GET /products | 7.1 ms | 70.4 ms | 133.1 ms | 219.3 ms |
| name:GET /products/{id} | 6.7 ms | 66.6 ms | 135.7 ms | 213.6 ms |
| name:GET /products/{id}/related | 6.4 ms | 66.5 ms | 135.5 ms | 216.7 ms |
| name:GET /products/search | 6.2 ms | 70.4 ms | 135.0 ms | 220.6 ms |
| name:GET /users/me | 7.0 ms | 83.0 ms | 145.7 ms | 216.9 ms |
| name:POST /carts | 6.6 ms | 72.4 ms | 135.3 ms | 221.6 ms |
| name:POST /carts/{id} | 9.5 ms | 73.2 ms | 137.6 ms | 218.4 ms |
| name:POST /invoices | 14.5 ms | 73.2 ms | 131.5 ms | 191.5 ms |
| name:POST /users/login | 62.1 ms | 159.8 ms | 218.6 ms | 252.4 ms |
| name:PUT /carts/{id}/product/quantity | 7.8 ms | 71.2 ms | 140.0 ms | 216.0 ms |
