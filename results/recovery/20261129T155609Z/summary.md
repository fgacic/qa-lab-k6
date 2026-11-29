# recovery

Recovery after the breakpoint: 90 reads/s; 30 s to settle, then 120 s held to the SLO.

Requests: 13508 (90.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:recovered}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:recovered}` | `p(99)<250` |
| pass | `dropped_iterations` | `count<10` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.2 ms | 6.1 ms | 7.0 ms | 16.6 ms |
| kind:read,phase:recovered | 5.2 ms | 6.1 ms | 7.0 ms | 15.3 ms |
| name:GET /categories/tree | 4.4 ms | 5.3 ms | 6.2 ms | 11.2 ms |
| name:GET /products?filter | 5.3 ms | 6.1 ms | 6.9 ms | 10.7 ms |
| name:GET /products | 5.5 ms | 6.3 ms | 7.3 ms | 16.6 ms |
| name:GET /products/{id} | 5.1 ms | 5.9 ms | 7.0 ms | 12.5 ms |
| name:GET /products/{id}/related | 5.1 ms | 6.0 ms | 6.9 ms | 10.7 ms |
| name:GET /products/search | 5.1 ms | 5.8 ms | 6.9 ms | 15.3 ms |
