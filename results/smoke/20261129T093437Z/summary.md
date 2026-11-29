# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `unexpected_status` | `rate==0` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 16.6 ms | 38.3 ms | 140.5 ms | 299.5 ms |
| kind:checkout | 38.3 ms | 38.5 ms | 38.5 ms | 38.5 ms |
| kind:read | 14.1 ms | 27.7 ms | 30.1 ms | 31.2 ms |
| kind:write | 23.3 ms | 81.8 ms | 89.6 ms | 90.3 ms |
| name:GET /brands | 8.0 ms | 8.8 ms | 8.9 ms | 8.9 ms |
| name:GET /categories/tree | 9.8 ms | 10.0 ms | 10.0 ms | 10.0 ms |
| name:GET /products?filter | 22.1 ms | 27.6 ms | 28.3 ms | 28.4 ms |
| name:GET /products | 6.4 ms | 20.3 ms | 20.5 ms | 20.5 ms |
| name:GET /products/{id} | 21.7 ms | 24.4 ms | 24.6 ms | 24.7 ms |
| name:GET /products/{id}/related | 10.8 ms | 11.2 ms | 11.2 ms | 11.2 ms |
| name:GET /products/search | 20.6 ms | 22.5 ms | 22.7 ms | 22.8 ms |
| name:GET /users/me | 8.9 ms | 9.3 ms | 9.4 ms | 9.4 ms |
| name:POST /carts | 24.2 ms | 32.6 ms | 33.9 ms | 34.2 ms |
| name:POST /carts/{id} | 18.1 ms | 29.0 ms | 29.5 ms | 29.6 ms |
| name:POST /invoices | 38.3 ms | 38.5 ms | 38.5 ms | 38.5 ms |
| name:POST /users/login | 87.1 ms | 87.1 ms | 87.1 ms | 87.1 ms |
