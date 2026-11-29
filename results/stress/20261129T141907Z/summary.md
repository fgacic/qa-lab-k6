# stress

Stress: the journey mix at 3.75× average, latency allowed 3× the SLO, errors not.

Requests: 131797 (235.3/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:stressed}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:stressed}` | `p(95)<1500` |
| pass | `http_req_duration{kind:write,phase:stressed}` | `p(95)<900` |
| pass | `http_req_duration{kind:read,phase:warm-up}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:stressed}` | `p(95)<300` |
| pass | `http_req_duration{kind:read,phase:stressed}` | `p(99)<750` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.1 ms | 10.6 ms | 21.6 ms | 326.7 ms |
| kind:checkout,phase:stressed | 11.8 ms | 16.5 ms | 21.7 ms | 26.6 ms |
| kind:read,phase:stressed | 5.0 ms | 9.2 ms | 15.0 ms | 34.1 ms |
| kind:read,phase:warm-up | 6.0 ms | 11.5 ms | 21.4 ms | 28.6 ms |
| kind:write,phase:stressed | 6.3 ms | 12.1 ms | 57.0 ms | 78.1 ms |
| name:GET /brands | 3.8 ms | 7.7 ms | 12.4 ms | 33.6 ms |
| name:GET /categories/tree | 4.1 ms | 7.9 ms | 13.2 ms | 30.0 ms |
| name:GET /products?filter | 5.1 ms | 8.6 ms | 13.9 ms | 33.3 ms |
| name:GET /products | 5.3 ms | 9.0 ms | 14.1 ms | 32.4 ms |
| name:GET /products/{id} | 4.9 ms | 8.7 ms | 15.3 ms | 30.8 ms |
| name:GET /products/{id}/related | 4.7 ms | 8.7 ms | 14.3 ms | 30.1 ms |
| name:GET /products/search | 4.7 ms | 8.1 ms | 13.9 ms | 32.7 ms |
| name:GET /users/me | 4.9 ms | 9.8 ms | 16.1 ms | 34.1 ms |
| name:POST /carts | 4.6 ms | 8.5 ms | 14.4 ms | 31.5 ms |
| name:POST /carts/{id} | 7.0 ms | 11.1 ms | 16.1 ms | 34.3 ms |
| name:POST /invoices | 11.8 ms | 16.8 ms | 22.0 ms | 38.5 ms |
| name:POST /users/login | 56.7 ms | 64.5 ms | 73.0 ms | 79.0 ms |
