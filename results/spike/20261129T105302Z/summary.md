# spike

Spike: average → 5× in 10 s and back; the recovered phase must meet the SLO again.

Requests: 55640 (121.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:baseline}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<250` |
| pass | `http_req_duration{kind:read,phase:spike}` | `p(95)<2000` |
| pass | `http_req_duration{kind:write,phase:recovered}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout,phase:recovered}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |
| pass | `unexpected_status{phase:spike}` | `rate<0.05` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 6.1 ms | 17.6 ms | 229.3 ms | 1284.1 ms |
| kind:checkout,phase:recovered | 13.6 ms | 17.8 ms | 23.0 ms | 26.2 ms |
| kind:read,phase:baseline | 6.8 ms | 13.0 ms | 22.4 ms | 30.8 ms |
| kind:read,phase:recovered | 5.7 ms | 8.9 ms | 11.6 ms | 32.4 ms |
| kind:read,phase:spike | 5.7 ms | 15.7 ms | 29.4 ms | 68.3 ms |
| kind:write,phase:recovered | 7.2 ms | 11.0 ms | 34.7 ms | 63.0 ms |
| name:GET /brands | 4.5 ms | 11.5 ms | 23.3 ms | 59.4 ms |
| name:GET /categories/tree | 4.8 ms | 12.5 ms | 23.9 ms | 65.6 ms |
| name:GET /products?filter | 6.0 ms | 12.9 ms | 25.0 ms | 64.9 ms |
| name:GET /products | 6.2 ms | 14.0 ms | 25.7 ms | 59.4 ms |
| name:GET /products/{id} | 5.8 ms | 13.3 ms | 26.8 ms | 68.3 ms |
| name:GET /products/{id}/related | 5.5 ms | 12.6 ms | 24.4 ms | 61.1 ms |
| name:GET /products/search | 5.4 ms | 12.4 ms | 25.6 ms | 66.4 ms |
| name:GET /users/me | 5.9 ms | 16.9 ms | 33.2 ms | 55.3 ms |
| name:POST /carts | 5.7 ms | 14.5 ms | 28.3 ms | 60.8 ms |
| name:POST /carts/{id} | 8.4 ms | 17.1 ms | 29.5 ms | 54.8 ms |
| name:POST /invoices | 13.8 ms | 23.8 ms | 41.0 ms | 70.9 ms |
| name:POST /users/login | 58.8 ms | 76.1 ms | 91.2 ms | 111.6 ms |
