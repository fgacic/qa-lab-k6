# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status` | `rate==0` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 16.5 ms | 37.1 ms | 136.2 ms | 279.0 ms |
| kind:checkout | 37.0 ms | 37.6 ms | 37.7 ms | 37.7 ms |
| kind:read | 14.3 ms | 30.8 ms | 32.0 ms | 32.4 ms |
| kind:write | 21.4 ms | 85.0 ms | 91.1 ms | 91.2 ms |
| name:GET /brands | 7.8 ms | 8.1 ms | 8.1 ms | 8.1 ms |
| name:GET /categories/tree | 10.5 ms | 10.9 ms | 11.0 ms | 11.0 ms |
| name:GET /products?filter | 27.1 ms | 32.2 ms | 32.3 ms | 32.4 ms |
| name:GET /products | 9.4 ms | 23.9 ms | 24.4 ms | 24.6 ms |
| name:GET /products/{id} | 25.4 ms | 29.0 ms | 29.3 ms | 29.4 ms |
| name:GET /products/{id}/related | 13.7 ms | 14.2 ms | 14.3 ms | 14.3 ms |
| name:GET /products/search | 23.0 ms | 27.9 ms | 28.8 ms | 29.0 ms |
| name:GET /users/me | 22.7 ms | 23.5 ms | 23.6 ms | 23.6 ms |
| name:POST /carts | 22.1 ms | 24.5 ms | 24.7 ms | 24.7 ms |
| name:POST /carts/{id} | 16.3 ms | 30.5 ms | 30.7 ms | 30.7 ms |
| name:POST /invoices | 37.0 ms | 37.6 ms | 37.7 ms | 37.7 ms |
| name:POST /users/login | 91.2 ms | 91.2 ms | 91.2 ms | 91.2 ms |
