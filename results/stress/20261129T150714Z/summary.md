# stress

Stress: the journey mix at 3.75× average, held to the plain SLO.

Requests: 132014 (259.3/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:stressed}` | `rate<0.01` |
| pass | `http_req_duration{kind:write,phase:stressed}` | `p(95)<300` |
| pass | `http_req_duration{kind:read,phase:stressed}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:stressed}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read,phase:warm-up}` | `p(95)<100` |
| pass | `http_req_duration{kind:checkout,phase:stressed}` | `p(95)<500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.1 ms | 10.5 ms | 26.1 ms | 642.2 ms |
| kind:checkout,phase:stressed | 11.9 ms | 16.0 ms | 24.5 ms | 34.5 ms |
| kind:read,phase:stressed | 5.0 ms | 8.9 ms | 13.8 ms | 38.9 ms |
| kind:read,phase:warm-up | 5.9 ms | 11.8 ms | 21.7 ms | 30.0 ms |
| kind:write,phase:stressed | 6.2 ms | 11.3 ms | 57.0 ms | 75.1 ms |
| name:DELETE /carts/{id}/product/{id} | 6.0 ms | 9.4 ms | 14.3 ms | 37.6 ms |
| name:GET /brands | 3.8 ms | 7.5 ms | 12.0 ms | 35.5 ms |
| name:GET /carts/{id} | 5.2 ms | 9.0 ms | 13.7 ms | 25.9 ms |
| name:GET /categories/tree | 4.1 ms | 7.9 ms | 12.6 ms | 33.8 ms |
| name:GET /favorites | 5.0 ms | 9.0 ms | 13.3 ms | 30.3 ms |
| name:GET /invoices | 7.8 ms | 11.3 ms | 16.9 ms | 30.8 ms |
| name:GET /invoices/{id} | 8.2 ms | 13.0 ms | 18.2 ms | 31.3 ms |
| name:GET /products?filter | 5.1 ms | 8.6 ms | 13.8 ms | 38.9 ms |
| name:GET /products | 5.3 ms | 8.9 ms | 14.1 ms | 37.6 ms |
| name:GET /products/{id} | 4.9 ms | 8.5 ms | 13.7 ms | 36.7 ms |
| name:GET /products/{id}/related | 4.7 ms | 8.6 ms | 13.0 ms | 35.8 ms |
| name:GET /products/search | 4.7 ms | 7.8 ms | 13.0 ms | 37.1 ms |
| name:GET /users/me | 5.0 ms | 8.7 ms | 14.4 ms | 35.9 ms |
| name:POST /carts | 4.6 ms | 8.0 ms | 13.1 ms | 33.5 ms |
| name:POST /carts/{id} | 6.9 ms | 10.7 ms | 15.7 ms | 44.2 ms |
| name:POST /invoices | 11.8 ms | 16.4 ms | 24.8 ms | 49.9 ms |
| name:POST /users/login | 56.8 ms | 63.1 ms | 73.7 ms | 98.5 ms |
| name:PUT /carts/{id}/product/quantity | 5.5 ms | 9.5 ms | 13.4 ms | 39.8 ms |
