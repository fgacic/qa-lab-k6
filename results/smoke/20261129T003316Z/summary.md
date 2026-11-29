# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (0.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status` | `rate==0` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 14.2 ms | 33.1 ms | 136.5 ms | 317.9 ms |
| kind:checkout | 32.3 ms | 32.3 ms | 32.3 ms | 32.3 ms |
| kind:read | 12.7 ms | 24.7 ms | 25.9 ms | 26.2 ms |
| kind:write | 14.9 ms | 69.5 ms | 78.1 ms | 79.3 ms |
| name:GET /brands | 7.1 ms | 7.9 ms | 8.0 ms | 8.0 ms |
| name:GET /categories/tree | 8.7 ms | 9.6 ms | 9.6 ms | 9.6 ms |
| name:GET /products?filter | 24.6 ms | 26.0 ms | 26.2 ms | 26.2 ms |
| name:GET /products | 19.6 ms | 30.9 ms | 35.3 ms | 36.4 ms |
| name:GET /products/{id} | 24.0 ms | 24.4 ms | 24.5 ms | 24.5 ms |
| name:GET /products/{id}/related | 11.0 ms | 11.4 ms | 11.4 ms | 11.5 ms |
| name:GET /products/search | 22.5 ms | 23.9 ms | 24.0 ms | 24.0 ms |
| name:GET /users/me | 18.4 ms | 20.0 ms | 20.1 ms | 20.1 ms |
| name:POST /carts | 19.6 ms | 21.1 ms | 21.2 ms | 21.2 ms |
| name:POST /carts/{id} | 13.4 ms | 27.8 ms | 29.3 ms | 29.7 ms |
| name:POST /invoices | 32.3 ms | 32.3 ms | 32.3 ms | 32.3 ms |
| name:POST /users/login | 79.3 ms | 79.3 ms | 79.3 ms | 79.3 ms |
