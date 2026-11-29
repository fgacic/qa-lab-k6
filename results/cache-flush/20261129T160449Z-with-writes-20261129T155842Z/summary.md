# cache-flush (API-09), with a product write every 15 s

120 catalogue reads/s for 300 s after a 60 s warm-up; read SLO p95 < 100 ms.

Requests: 43293 (120.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `revoked_token_accepted` | `count>0` |
| pass | `checks` | `rate>0.99` |
| pass | `unexpected_status{phase:measure}` | `rate<0.01` |
| pass | `product_writes` | `count>=19` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(99)<250` |
| pass | `dropped_iterations` | `count<10` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.8 ms | 6.6 ms | 7.8 ms | 286.9 ms |
| kind:read,phase:measure | 4.8 ms | 6.6 ms | 7.8 ms | 162.2 ms |
| name:GET /categories/tree | 4.1 ms | 4.9 ms | 5.8 ms | 11.8 ms |
| name:GET /products?filter | 4.9 ms | 7.2 ms | 8.2 ms | 161.4 ms |
| name:GET /products | 5.0 ms | 5.9 ms | 6.9 ms | 151.8 ms |
| name:GET /products/{id} | 4.7 ms | 6.6 ms | 7.6 ms | 162.2 ms |
| name:GET /products/{id}/related | 4.8 ms | 7.0 ms | 8.3 ms | 139.2 ms |
| name:GET /products/search | 4.7 ms | 6.0 ms | 7.2 ms | 117.9 ms |
| name:GET /users/logout | 5.1 ms | 5.4 ms | 5.4 ms | 5.4 ms |
| name:PATCH /products/{id} | 10.6 ms | 11.3 ms | 109.2 ms | 133.7 ms |
