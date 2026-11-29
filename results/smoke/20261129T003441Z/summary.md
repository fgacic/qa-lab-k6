# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks` | `rate>0.99` |
| pass | `unexpected_status` | `rate==0` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 13.8 ms | 34.0 ms | 121.9 ms | 253.5 ms |
| kind:checkout | 33.8 ms | 35.1 ms | 35.2 ms | 35.2 ms |
| kind:read | 13.4 ms | 25.0 ms | 27.5 ms | 29.3 ms |
| kind:write | 19.9 ms | 71.4 ms | 79.5 ms | 80.4 ms |
| name:GET /brands | 7.1 ms | 7.5 ms | 7.5 ms | 7.5 ms |
| name:GET /categories/tree | 8.2 ms | 8.3 ms | 8.3 ms | 8.3 ms |
| name:GET /products?filter | 21.3 ms | 28.2 ms | 29.1 ms | 29.3 ms |
| name:GET /products | 10.5 ms | 24.6 ms | 26.6 ms | 27.1 ms |
| name:GET /products/{id} | 24.0 ms | 24.3 ms | 24.3 ms | 24.4 ms |
| name:GET /products/{id}/related | 12.3 ms | 12.4 ms | 12.4 ms | 12.4 ms |
| name:GET /products/search | 18.4 ms | 23.7 ms | 24.7 ms | 25.0 ms |
| name:GET /users/me | 20.4 ms | 20.7 ms | 20.7 ms | 20.7 ms |
| name:POST /carts | 20.6 ms | 23.2 ms | 23.7 ms | 23.8 ms |
| name:POST /carts/{id} | 12.8 ms | 27.7 ms | 27.7 ms | 27.7 ms |
| name:POST /invoices | 33.8 ms | 35.1 ms | 35.2 ms | 35.2 ms |
| name:POST /users/login | 80.4 ms | 80.4 ms | 80.4 ms | 80.4 ms |
