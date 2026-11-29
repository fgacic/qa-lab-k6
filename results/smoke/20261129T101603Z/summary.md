# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (0.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `unexpected_status` | `rate==0` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 19.3 ms | 36.0 ms | 130.0 ms | 290.9 ms |
| kind:checkout | 33.3 ms | 36.9 ms | 37.2 ms | 37.3 ms |
| kind:read | 16.3 ms | 27.9 ms | 33.0 ms | 35.7 ms |
| kind:write | 19.4 ms | 64.0 ms | 76.8 ms | 79.2 ms |
| name:GET /brands | 7.8 ms | 9.2 ms | 9.3 ms | 9.4 ms |
| name:GET /categories/tree | 8.3 ms | 10.5 ms | 10.7 ms | 10.7 ms |
| name:GET /products?filter | 25.9 ms | 28.7 ms | 29.0 ms | 29.1 ms |
| name:GET /products | 15.9 ms | 25.8 ms | 27.4 ms | 27.8 ms |
| name:GET /products/{id} | 25.4 ms | 25.6 ms | 25.7 ms | 25.7 ms |
| name:GET /products/{id}/related | 13.3 ms | 14.0 ms | 14.0 ms | 14.1 ms |
| name:GET /products/search | 23.5 ms | 26.8 ms | 27.0 ms | 27.1 ms |
| name:GET /users/me | 20.5 ms | 23.0 ms | 23.2 ms | 23.2 ms |
| name:POST /carts | 20.1 ms | 23.4 ms | 23.5 ms | 23.5 ms |
| name:POST /carts/{id} | 18.2 ms | 27.2 ms | 27.6 ms | 27.8 ms |
| name:POST /invoices | 33.3 ms | 36.9 ms | 37.2 ms | 37.3 ms |
| name:POST /users/login | 79.2 ms | 79.2 ms | 79.2 ms | 79.2 ms |
