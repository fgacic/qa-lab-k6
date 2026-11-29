# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 55 (0.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `unexpected_status` | `rate==0` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 15.1 ms | 53.4 ms | 174.5 ms | 273.6 ms |
| kind:checkout | 32.4 ms | 37.6 ms | 38.0 ms | 38.2 ms |
| kind:read | 14.0 ms | 29.2 ms | 30.1 ms | 30.3 ms |
| kind:write | 17.0 ms | 89.2 ms | 89.9 ms | 90.0 ms |
| name:GET /brands | 6.4 ms | 7.9 ms | 8.0 ms | 8.1 ms |
| name:GET /categories/tree | 9.0 ms | 10.8 ms | 11.0 ms | 11.0 ms |
| name:GET /products?filter | 22.4 ms | 29.4 ms | 29.5 ms | 29.6 ms |
| name:GET /products | 8.3 ms | 23.9 ms | 24.6 ms | 24.8 ms |
| name:GET /products/{id} | 28.2 ms | 28.4 ms | 28.5 ms | 28.5 ms |
| name:GET /products/{id}/related | 14.0 ms | 14.2 ms | 14.3 ms | 14.3 ms |
| name:GET /products/search | 19.0 ms | 25.0 ms | 25.5 ms | 25.6 ms |
| name:GET /users/me | 15.4 ms | 23.7 ms | 24.5 ms | 24.6 ms |
| name:POST /carts | 17.9 ms | 21.3 ms | 21.7 ms | 21.8 ms |
| name:POST /carts/{id} | 16.9 ms | 27.2 ms | 29.8 ms | 30.4 ms |
| name:POST /invoices | 32.4 ms | 37.6 ms | 38.0 ms | 38.2 ms |
| name:POST /users/login | 89.0 ms | 89.0 ms | 89.0 ms | 89.0 ms |
