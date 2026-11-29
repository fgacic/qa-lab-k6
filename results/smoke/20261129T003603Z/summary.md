# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `unexpected_status` | `rate==0` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 13.9 ms | 31.3 ms | 125.3 ms | 271.8 ms |
| kind:checkout | 31.1 ms | 32.0 ms | 32.1 ms | 32.2 ms |
| kind:read | 12.3 ms | 25.5 ms | 26.7 ms | 27.4 ms |
| kind:write | 18.9 ms | 60.0 ms | 75.7 ms | 79.0 ms |
| name:GET /brands | 7.1 ms | 7.4 ms | 7.4 ms | 7.4 ms |
| name:GET /categories/tree | 7.9 ms | 8.4 ms | 8.4 ms | 8.4 ms |
| name:GET /products?filter | 23.7 ms | 25.5 ms | 25.5 ms | 25.5 ms |
| name:GET /products | 9.0 ms | 21.5 ms | 21.5 ms | 21.5 ms |
| name:GET /products/{id} | 23.8 ms | 24.8 ms | 24.9 ms | 24.9 ms |
| name:GET /products/{id}/related | 11.5 ms | 12.0 ms | 12.0 ms | 12.0 ms |
| name:GET /products/search | 17.4 ms | 23.6 ms | 24.5 ms | 24.7 ms |
| name:GET /users/me | 9.0 ms | 9.7 ms | 9.7 ms | 9.7 ms |
| name:POST /carts | 19.6 ms | 21.1 ms | 21.2 ms | 21.3 ms |
| name:POST /carts/{id} | 14.9 ms | 24.7 ms | 25.0 ms | 25.1 ms |
| name:POST /invoices | 31.1 ms | 32.0 ms | 32.1 ms | 32.2 ms |
| name:POST /users/login | 79.0 ms | 79.0 ms | 79.0 ms | 79.0 ms |
