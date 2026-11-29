# recovery

Recovery after the breakpoint: 90 reads/s; 30 s to settle, then 120 s held to the SLO.

Requests: 13508 (90.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<250` |
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `dropped_iterations` | `count<10` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.4 ms | 6.7 ms | 8.0 ms | 147.6 ms |
| kind:read,phase:recovered | 5.5 ms | 6.8 ms | 8.1 ms | 147.6 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.7 ms | 5.7 ms | 6.9 ms | 88.1 ms |
| name:GET /products?filter | 5.5 ms | 6.8 ms | 8.3 ms | 89.8 ms |
| name:GET /products | 5.7 ms | 6.8 ms | 8.0 ms | 60.1 ms |
| name:GET /products/{id} | 5.3 ms | 6.5 ms | 7.6 ms | 147.6 ms |
| name:GET /products/{id}/related | 5.3 ms | 6.9 ms | 8.1 ms | 70.5 ms |
| name:GET /products/search | 5.3 ms | 6.5 ms | 7.9 ms | 63.9 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
