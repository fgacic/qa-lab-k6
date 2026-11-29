# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `checks` | `rate>0.99` |
| pass | `unexpected_status` | `rate==0` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 16.3 ms | 37.3 ms | 127.7 ms | 258.4 ms |
| kind:checkout | 36.9 ms | 38.5 ms | 38.7 ms | 38.7 ms |
| kind:read | 14.5 ms | 27.3 ms | 30.6 ms | 31.5 ms |
| kind:write | 21.6 ms | 72.9 ms | 84.6 ms | 86.5 ms |
| name:GET /brands | 7.0 ms | 7.7 ms | 7.8 ms | 7.8 ms |
| name:GET /categories/tree | 7.8 ms | 8.6 ms | 8.6 ms | 8.6 ms |
| name:GET /products?filter | 16.8 ms | 30.5 ms | 31.3 ms | 31.5 ms |
| name:GET /products | 6.6 ms | 16.4 ms | 18.6 ms | 19.2 ms |
| name:GET /products/{id} | 17.1 ms | 24.9 ms | 25.6 ms | 25.7 ms |
| name:GET /products/{id}/related | 13.0 ms | 14.2 ms | 14.3 ms | 14.3 ms |
| name:GET /products/search | 22.2 ms | 28.1 ms | 29.0 ms | 29.2 ms |
| name:GET /users/me | 19.3 ms | 20.7 ms | 20.8 ms | 20.8 ms |
| name:POST /carts | 22.2 ms | 24.6 ms | 25.0 ms | 25.2 ms |
| name:POST /carts/{id} | 17.6 ms | 27.2 ms | 27.5 ms | 27.5 ms |
| name:POST /invoices | 36.9 ms | 38.5 ms | 38.7 ms | 38.7 ms |
| name:POST /users/login | 86.5 ms | 86.5 ms | 86.5 ms | 86.5 ms |
