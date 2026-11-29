# recovery

Recovery after the breakpoint: 40 reads/s; 30 s to settle, then 120 s held to the SLO.

Requests: 6008 (40.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout,phase:recovered}` | `p(95)<500` |
| pass | `http_req_duration{kind:write,phase:recovered}` | `p(95)<300` |
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<250` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<100` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 11.2 ms | 16.9 ms | 20.6 ms | 42.0 ms |
| kind:checkout,phase:recovered | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| kind:read,phase:recovered | 11.3 ms | 16.8 ms | 20.4 ms | 42.0 ms |
| kind:write,phase:recovered | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 9.5 ms | 15.0 ms | 19.8 ms | 32.1 ms |
| name:GET /products?filter | 11.4 ms | 17.0 ms | 21.2 ms | 42.0 ms |
| name:GET /products | 11.8 ms | 17.5 ms | 21.0 ms | 30.8 ms |
| name:GET /products/{id} | 11.0 ms | 16.5 ms | 20.4 ms | 37.6 ms |
| name:GET /products/{id}/related | 11.0 ms | 16.8 ms | 20.3 ms | 24.1 ms |
| name:GET /products/search | 11.0 ms | 16.7 ms | 19.7 ms | 27.1 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
