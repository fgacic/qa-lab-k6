# spike

Spike: average → 5× in 10 s and back; the recovered phase must meet the SLO again.

Requests: 53369 (176.3/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read,phase:spike}` | `p(95)<2000` |
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:recovered}` | `p(95)<500` |
| pass | `unexpected_status{phase:spike}` | `rate<0.05` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:baseline}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<250` |
| pass | `http_req_duration{kind:write,phase:recovered}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 14.3 ms | 117.8 ms | 244.3 ms | 360.3 ms |
| kind:checkout,phase:recovered | 18.4 ms | 23.9 ms | 27.2 ms | 28.7 ms |
| kind:read,phase:baseline | 7.9 ms | 13.1 ms | 21.7 ms | 45.4 ms |
| kind:read,phase:recovered | 7.6 ms | 12.6 ms | 16.6 ms | 68.8 ms |
| kind:read,phase:spike | 32.1 ms | 138.1 ms | 266.8 ms | 307.5 ms |
| kind:write,phase:recovered | 9.9 ms | 14.7 ms | 56.0 ms | 65.9 ms |
| name:GET /brands | 11.2 ms | 115.8 ms | 261.3 ms | 297.9 ms |
| name:GET /categories/tree | 11.9 ms | 118.0 ms | 244.1 ms | 302.7 ms |
| name:GET /products?filter | 12.1 ms | 115.2 ms | 225.8 ms | 305.8 ms |
| name:GET /products | 13.1 ms | 118.7 ms | 241.0 ms | 307.5 ms |
| name:GET /products/{id} | 12.0 ms | 111.7 ms | 245.5 ms | 297.1 ms |
| name:GET /products/{id}/related | 12.3 ms | 107.6 ms | 251.8 ms | 306.6 ms |
| name:GET /products/search | 11.3 ms | 114.6 ms | 228.3 ms | 302.7 ms |
| name:GET /users/me | 13.4 ms | 115.8 ms | 253.2 ms | 294.0 ms |
| name:POST /carts | 11.1 ms | 114.9 ms | 259.3 ms | 302.3 ms |
| name:POST /carts/{id} | 18.1 ms | 121.0 ms | 239.5 ms | 311.7 ms |
| name:POST /invoices | 26.1 ms | 129.9 ms | 234.9 ms | 303.3 ms |
| name:POST /users/login | 81.2 ms | 258.1 ms | 342.2 ms | 360.3 ms |
