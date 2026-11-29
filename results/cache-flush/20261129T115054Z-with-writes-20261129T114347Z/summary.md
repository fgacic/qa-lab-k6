# cache-flush (API-09), with a product write every 15 s

120 catalogue reads/s for 300 s after a 60 s warm-up; read SLO p95 < 100 ms.

Requests: 43300 (120.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:measure}` | `rate<0.01` |
| pass | `product_writes` | `count>=19` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |
| pass | `dropped_iterations` | `count<10` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.1 ms | 6.8 ms | 8.0 ms | 239.3 ms |
| kind:read,phase:measure | 5.0 ms | 6.9 ms | 7.9 ms | 20.9 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.3 ms | 5.2 ms | 6.0 ms | 11.1 ms |
| name:GET /products?filter | 5.1 ms | 7.4 ms | 8.4 ms | 20.9 ms |
| name:GET /products | 5.3 ms | 6.3 ms | 7.4 ms | 24.9 ms |
| name:GET /products/{id} | 5.0 ms | 6.8 ms | 7.8 ms | 18.9 ms |
| name:GET /products/{id}/related | 5.0 ms | 7.3 ms | 8.2 ms | 17.7 ms |
| name:GET /products/search | 4.9 ms | 6.4 ms | 7.4 ms | 14.5 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:PATCH /products/{id} | 10.4 ms | 11.3 ms | 11.3 ms | 11.3 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
