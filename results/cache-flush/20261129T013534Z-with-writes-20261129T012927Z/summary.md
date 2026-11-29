# cache-flush (API-09), with a product write every 15 s

120 catalogue reads/s for 300 s after a 60 s warm-up; read SLO p95 < 100 ms.

Requests: 43295 (120.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:measure}` | `rate<0.01` |
| pass | `product_writes` | `count>=19` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write,phase:measure}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout,phase:measure}` | `p(95)<500` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(99)<250` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.8 ms | 7.9 ms | 9.5 ms | 243.5 ms |
| kind:checkout,phase:measure | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| kind:read,phase:measure | 5.8 ms | 8.0 ms | 9.4 ms | 28.5 ms |
| kind:write,phase:measure | 58.5 ms | 60.7 ms | 60.7 ms | 60.7 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.8 ms | 6.3 ms | 7.1 ms | 16.9 ms |
| name:GET /products?filter | 5.8 ms | 8.6 ms | 9.9 ms | 27.6 ms |
| name:GET /products | 6.0 ms | 7.4 ms | 8.6 ms | 28.3 ms |
| name:GET /products/{id} | 5.6 ms | 7.8 ms | 9.2 ms | 28.1 ms |
| name:GET /products/{id}/related | 5.8 ms | 8.6 ms | 9.6 ms | 28.5 ms |
| name:GET /products/search | 5.6 ms | 7.3 ms | 9.0 ms | 26.9 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:PATCH /products/{id} | 12.0 ms | 13.3 ms | 13.5 ms | 13.6 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
