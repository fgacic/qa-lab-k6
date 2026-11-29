# stress

Stress: the journey mix at 3.75× average, latency allowed 3× the SLO, errors not.

Requests: 131073 (217.6/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:stressed}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:stressed}` | `p(95)<1500` |
| pass | `http_req_duration{kind:read,phase:stressed}` | `p(95)<300` |
| pass | `http_req_duration{kind:read,phase:stressed}` | `p(99)<750` |
| pass | `http_req_duration{kind:read,phase:warm-up}` | `p(95)<100` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write,phase:stressed}` | `p(95)<900` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 9.1 ms | 56.1 ms | 232.3 ms | 1239.6 ms |
| kind:checkout,phase:stressed | 24.0 ms | 81.2 ms | 206.9 ms | 457.8 ms |
| kind:read,phase:stressed | 9.0 ms | 59.0 ms | 234.7 ms | 440.8 ms |
| kind:read,phase:warm-up | 8.6 ms | 14.3 ms | 23.9 ms | 52.9 ms |
| kind:write,phase:stressed | 12.5 ms | 70.5 ms | 240.1 ms | 457.7 ms |
| name:GET /brands | 6.7 ms | 40.7 ms | 143.0 ms | 432.5 ms |
| name:GET /categories/tree | 7.1 ms | 43.8 ms | 159.6 ms | 430.8 ms |
| name:GET /products?filter | 8.5 ms | 46.9 ms | 189.3 ms | 436.0 ms |
| name:GET /products | 8.8 ms | 47.0 ms | 173.7 ms | 432.4 ms |
| name:GET /products/{id} | 8.2 ms | 45.5 ms | 164.2 ms | 426.2 ms |
| name:GET /products/{id}/related | 8.0 ms | 43.4 ms | 150.6 ms | 437.4 ms |
| name:GET /products/search | 7.8 ms | 47.1 ms | 183.9 ms | 440.8 ms |
| name:GET /users/me | 8.7 ms | 46.6 ms | 171.3 ms | 427.0 ms |
| name:POST /carts | 8.3 ms | 45.2 ms | 187.1 ms | 432.0 ms |
| name:POST /carts/{id} | 13.3 ms | 55.0 ms | 179.1 ms | 439.9 ms |
| name:POST /invoices | 22.2 ms | 72.5 ms | 189.0 ms | 457.8 ms |
| name:POST /users/login | 64.4 ms | 115.6 ms | 331.6 ms | 457.7 ms |
