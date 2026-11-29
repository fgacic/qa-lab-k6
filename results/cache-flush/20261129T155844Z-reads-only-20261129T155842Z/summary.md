# cache-flush (API-09), reads only

120 catalogue reads/s for 300 s after a 60 s warm-up; read SLO p95 < 100 ms.

Requests: 43277 (120.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read,phase:measure}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:measure}` | `p(99)<250` |
| pass | `revoked_token_accepted` | `count==0` |
| pass | `unexpected_status{phase:measure}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `dropped_iterations` | `count<10` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 4.8 ms | 5.7 ms | 6.7 ms | 387.6 ms |
| kind:read,phase:measure | 4.8 ms | 5.7 ms | 6.6 ms | 17.0 ms |
| name:GET /categories/tree | 4.1 ms | 4.8 ms | 5.4 ms | 9.5 ms |
| name:GET /products?filter | 4.9 ms | 5.8 ms | 7.2 ms | 13.1 ms |
| name:GET /products | 5.0 ms | 5.9 ms | 6.7 ms | 17.5 ms |
| name:GET /products/{id} | 4.7 ms | 5.6 ms | 6.6 ms | 16.6 ms |
| name:GET /products/{id}/related | 4.7 ms | 5.8 ms | 6.9 ms | 13.7 ms |
| name:GET /products/search | 4.7 ms | 5.6 ms | 6.6 ms | 14.8 ms |
| name:GET /users/logout | 5.1 ms | 5.3 ms | 5.3 ms | 5.3 ms |
