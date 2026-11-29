# cache-flush (API-09), reads only

120 catalogue reads/s for 300 s after a 60 s warm-up; read SLO p95 < 100 ms.

Requests: 43276 (120.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `dropped_iterations` | `count<10` |
| pass | `unexpected_status{phase:measure}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |
| pass | `revoked_token_accepted` | `count==0` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.9 ms | 5.7 ms | 6.7 ms | 308.8 ms |
| kind:read,phase:measure | 4.9 ms | 5.7 ms | 6.6 ms | 23.0 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.2 ms | 4.8 ms | 5.4 ms | 8.6 ms |
| name:GET /products?filter | 4.9 ms | 5.8 ms | 6.9 ms | 23.0 ms |
| name:GET /products | 5.1 ms | 5.9 ms | 6.6 ms | 17.6 ms |
| name:GET /products/{id} | 4.8 ms | 5.6 ms | 6.6 ms | 12.4 ms |
| name:GET /products/{id}/related | 4.7 ms | 5.7 ms | 6.9 ms | 14.9 ms |
| name:GET /products/search | 4.8 ms | 5.6 ms | 6.4 ms | 20.4 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:PATCH /products/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
