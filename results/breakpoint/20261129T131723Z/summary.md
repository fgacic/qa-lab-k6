# breakpoint

Breakpoint: reads ramped from 100 to 1600/s (+50 every 20 s), aborted when p95 > 100 ms or errors > 5%; dropped iterations (k6 behind) are reported, not a stop condition.

Requests: 247650 (606.7/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| **FAIL** | `dropped_iterations` | `count<10` |
| **FAIL** | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `unexpected_status` | `rate<0.05` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.2 ms | 195.0 ms | 483.5 ms | 578.3 ms |
| kind:read | 5.2 ms | 195.0 ms | 483.5 ms | 578.3 ms |
| name:GET /brands | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:GET /categories/tree | 4.3 ms | 192.1 ms | 489.1 ms | 575.8 ms |
| name:GET /products?filter | 5.2 ms | 198.0 ms | 486.9 ms | 577.5 ms |
| name:GET /products | 5.4 ms | 199.9 ms | 494.2 ms | 577.3 ms |
| name:GET /products/{id} | 5.0 ms | 196.0 ms | 482.3 ms | 578.3 ms |
| name:GET /products/{id}/related | 5.0 ms | 135.1 ms | 471.8 ms | 576.1 ms |
| name:GET /products/search | 5.0 ms | 125.6 ms | 471.3 ms | 577.5 ms |
| name:GET /users/me | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /carts/{id} | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /invoices | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| name:POST /users/login | 0.0 ms | 0.0 ms | 0.0 ms | 0.0 ms |
