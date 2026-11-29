# recovery

Recovery after the breakpoint: 40 reads/s; 30 s to settle, then 120 s held to the SLO.

Requests: 6008 (40.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write,phase:recovered}` | `p(95)<600` |
| pass | `checks` | `rate>0.99` |
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:recovered}` | `p(95)<1200` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<250` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<600` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 9.1 ms | 11.2 ms | 14.0 ms | 34.3 ms |
| kind:checkout,phase:recovered | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| kind:read,phase:recovered | 9.1 ms | 11.2 ms | 14.0 ms | 34.3 ms |
| kind:write,phase:recovered | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 7.8 ms | 8.8 ms | 9.3 ms | 12.2 ms |
| name:GET /products?filter | 9.2 ms | 11.2 ms | 14.0 ms | 22.2 ms |
| name:GET /products | 9.4 ms | 11.1 ms | 14.3 ms | 29.5 ms |
| name:GET /products/{id} | 8.9 ms | 11.1 ms | 13.2 ms | 34.3 ms |
| name:GET /products/{id}/related | 8.9 ms | 12.1 ms | 14.5 ms | 31.0 ms |
| name:GET /products/search | 9.0 ms | 10.7 ms | 14.9 ms | 27.6 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
