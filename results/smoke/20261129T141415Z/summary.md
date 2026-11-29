# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |
| pass | `unexpected_status` | `rate==0` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 16.6 ms | 30.5 ms | 139.4 ms | 304.5 ms |
| kind:checkout | 25.7 ms | 29.0 ms | 29.3 ms | 29.4 ms |
| kind:read | 14.1 ms | 29.1 ms | 31.8 ms | 33.1 ms |
| kind:write | 18.3 ms | 69.5 ms | 84.4 ms | 87.3 ms |
| name:GET /brands | 6.1 ms | 7.4 ms | 7.5 ms | 7.5 ms |
| name:GET /categories/tree | 7.6 ms | 10.7 ms | 11.0 ms | 11.1 ms |
| name:GET /products?filter | 25.5 ms | 29.6 ms | 29.8 ms | 29.9 ms |
| name:GET /products | 5.9 ms | 22.4 ms | 24.4 ms | 24.9 ms |
| name:GET /products/{id} | 28.3 ms | 32.6 ms | 33.0 ms | 33.1 ms |
| name:GET /products/{id}/related | 13.6 ms | 14.0 ms | 14.0 ms | 14.1 ms |
| name:GET /products/search | 22.2 ms | 24.9 ms | 24.9 ms | 24.9 ms |
| name:GET /users/me | 17.6 ms | 20.3 ms | 20.5 ms | 20.6 ms |
| name:POST /carts | 19.6 ms | 22.5 ms | 22.7 ms | 22.7 ms |
| name:POST /carts/{id} | 16.4 ms | 28.3 ms | 28.7 ms | 28.8 ms |
| name:POST /invoices | 25.7 ms | 29.0 ms | 29.3 ms | 29.4 ms |
| name:POST /users/login | 74.0 ms | 74.0 ms | 74.0 ms | 74.0 ms |
