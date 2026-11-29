# cache-flush (API-09), with a product write every 15 s

120 catalogue reads/s for 300 s after a 60 s warm-up; read SLO p95 < 100 ms.

Requests: 43300 (120.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `product_writes` | `count>=19` |
| pass | `unexpected_status{phase:measure}` | `rate<0.01` |
| pass | `dropped_iterations` | `count<10` |
| pass | `revoked_token_accepted` | `count>0` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(99)<250` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(95)<100` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.9 ms | 6.6 ms | 7.7 ms | 264.0 ms |
| kind:read,phase:measure | 4.9 ms | 6.7 ms | 7.7 ms | 19.6 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.2 ms | 4.9 ms | 5.6 ms | 11.9 ms |
| name:GET /products?filter | 5.0 ms | 7.2 ms | 8.1 ms | 14.6 ms |
| name:GET /products | 5.1 ms | 6.0 ms | 6.9 ms | 16.2 ms |
| name:GET /products/{id} | 4.8 ms | 6.6 ms | 7.4 ms | 15.2 ms |
| name:GET /products/{id}/related | 4.8 ms | 7.0 ms | 7.8 ms | 14.6 ms |
| name:GET /products/search | 4.8 ms | 6.1 ms | 7.0 ms | 19.6 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:PATCH /products/{id} | 10.3 ms | 10.8 ms | 11.4 ms | 11.6 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
