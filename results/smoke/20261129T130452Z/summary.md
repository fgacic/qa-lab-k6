# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `unexpected_status` | `rate==0` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 17.0 ms | 36.3 ms | 131.7 ms | 262.1 ms |
| kind:checkout | 35.8 ms | 38.0 ms | 38.2 ms | 38.2 ms |
| kind:read | 15.1 ms | 30.1 ms | 30.7 ms | 30.9 ms |
| kind:write | 18.9 ms | 68.8 ms | 86.6 ms | 90.6 ms |
| name:GET /brands | 7.7 ms | 7.9 ms | 7.9 ms | 7.9 ms |
| name:GET /categories/tree | 8.3 ms | 10.5 ms | 10.7 ms | 10.8 ms |
| name:GET /products?filter | 26.9 ms | 30.7 ms | 30.9 ms | 30.9 ms |
| name:GET /products | 6.3 ms | 19.0 ms | 19.0 ms | 19.0 ms |
| name:GET /products/{id} | 28.4 ms | 30.1 ms | 30.2 ms | 30.2 ms |
| name:GET /products/{id}/related | 15.4 ms | 17.4 ms | 17.6 ms | 17.6 ms |
| name:GET /products/search | 17.2 ms | 27.1 ms | 28.1 ms | 28.3 ms |
| name:GET /users/me | 21.3 ms | 22.1 ms | 22.1 ms | 22.1 ms |
| name:POST /carts | 19.5 ms | 21.0 ms | 21.0 ms | 21.0 ms |
| name:POST /carts/{id} | 17.2 ms | 31.7 ms | 33.6 ms | 34.1 ms |
| name:POST /invoices | 35.8 ms | 38.0 ms | 38.2 ms | 38.2 ms |
| name:POST /users/login | 90.6 ms | 90.6 ms | 90.6 ms | 90.6 ms |
