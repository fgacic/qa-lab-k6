# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `unexpected_status` | `rate==0` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 15.0 ms | 35.8 ms | 127.1 ms | 258.0 ms |
| kind:checkout | 35.0 ms | 38.3 ms | 38.6 ms | 38.7 ms |
| kind:read | 13.7 ms | 27.8 ms | 30.3 ms | 31.2 ms |
| kind:write | 17.6 ms | 79.2 ms | 85.5 ms | 85.7 ms |
| name:GET /brands | 8.3 ms | 8.8 ms | 8.8 ms | 8.8 ms |
| name:GET /categories/tree | 11.2 ms | 11.4 ms | 11.4 ms | 11.4 ms |
| name:GET /products?filter | 16.1 ms | 28.5 ms | 28.8 ms | 28.9 ms |
| name:GET /products | 6.2 ms | 20.5 ms | 20.6 ms | 20.6 ms |
| name:GET /products/{id} | 24.1 ms | 25.6 ms | 25.7 ms | 25.8 ms |
| name:GET /products/{id}/related | 11.4 ms | 13.5 ms | 13.7 ms | 13.7 ms |
| name:GET /products/search | 20.6 ms | 30.3 ms | 31.0 ms | 31.2 ms |
| name:GET /users/me | 22.0 ms | 23.0 ms | 23.1 ms | 23.1 ms |
| name:POST /carts | 22.0 ms | 24.1 ms | 24.4 ms | 24.5 ms |
| name:POST /carts/{id} | 17.1 ms | 29.8 ms | 29.9 ms | 29.9 ms |
| name:POST /invoices | 35.0 ms | 38.3 ms | 38.6 ms | 38.7 ms |
| name:POST /users/login | 84.7 ms | 84.7 ms | 84.7 ms | 84.7 ms |
