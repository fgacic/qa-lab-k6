# cache-flush (API-09), reads only

120 catalogue reads/s for 300 s after a 60 s warm-up; read SLO p95 < 100 ms.

Requests: 43276 (120.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:measure}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `revoked_token_accepted` | `count==0` |
| pass | `dropped_iterations` | `count<10` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(99)<250` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.1 ms | 6.5 ms | 7.9 ms | 274.4 ms |
| kind:read,phase:measure | 5.1 ms | 6.5 ms | 7.9 ms | 157.2 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.3 ms | 5.5 ms | 6.6 ms | 114.6 ms |
| name:GET /products?filter | 5.1 ms | 6.6 ms | 8.0 ms | 152.6 ms |
| name:GET /products | 5.3 ms | 6.7 ms | 7.9 ms | 122.0 ms |
| name:GET /products/{id} | 5.0 ms | 6.3 ms | 7.9 ms | 157.2 ms |
| name:GET /products/{id}/related | 4.9 ms | 6.4 ms | 8.3 ms | 147.5 ms |
| name:GET /products/search | 5.0 ms | 6.3 ms | 7.3 ms | 150.9 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:PATCH /products/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
