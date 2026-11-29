# cache-flush (API-09), reads only

120 catalogue reads/s for 300 s after a 60 s warm-up; read SLO p95 < 100 ms.

Requests: 43275 (120.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout,phase:measure}` | `p(95)<500` |
| pass | `revoked_token_accepted` | `count==0` |
| pass | `unexpected_status{phase:measure}` | `rate<0.01` |
| pass | `http_req_duration{kind:write,phase:measure}` | `p(95)<300` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.5 ms | 7.2 ms | 8.2 ms | 300.3 ms |
| kind:checkout,phase:measure | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| kind:read,phase:measure | 5.5 ms | 7.2 ms | 8.0 ms | 31.6 ms |
| kind:write,phase:measure | 31.4 ms | 57.4 ms | 57.4 ms | 57.5 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.7 ms | 6.2 ms | 6.9 ms | 22.1 ms |
| name:GET /products?filter | 5.6 ms | 7.3 ms | 8.6 ms | 29.3 ms |
| name:GET /products | 5.8 ms | 7.3 ms | 8.2 ms | 31.6 ms |
| name:GET /products/{id} | 5.4 ms | 7.0 ms | 8.0 ms | 27.5 ms |
| name:GET /products/{id}/related | 5.4 ms | 7.1 ms | 8.4 ms | 27.0 ms |
| name:GET /products/search | 5.4 ms | 7.0 ms | 7.8 ms | 23.9 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:PATCH /products/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
