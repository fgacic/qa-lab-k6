# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `unexpected_status` | `rate==0` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 16.1 ms | 36.6 ms | 138.5 ms | 281.3 ms |
| kind:checkout | 36.2 ms | 38.1 ms | 38.3 ms | 38.3 ms |
| kind:read | 14.7 ms | 29.3 ms | 30.2 ms | 30.9 ms |
| kind:write | 16.8 ms | 82.1 ms | 92.2 ms | 93.4 ms |
| name:GET /brands | 7.6 ms | 7.7 ms | 7.7 ms | 7.7 ms |
| name:GET /categories/tree | 10.0 ms | 12.0 ms | 12.2 ms | 12.2 ms |
| name:GET /products?filter | 26.4 ms | 30.5 ms | 30.8 ms | 30.9 ms |
| name:GET /products | 6.2 ms | 17.9 ms | 18.1 ms | 18.1 ms |
| name:GET /products/{id} | 26.3 ms | 28.0 ms | 28.2 ms | 28.2 ms |
| name:GET /products/{id}/related | 13.6 ms | 15.5 ms | 15.7 ms | 15.8 ms |
| name:GET /products/search | 23.1 ms | 27.5 ms | 28.1 ms | 28.2 ms |
| name:GET /users/me | 17.2 ms | 21.5 ms | 21.9 ms | 22.0 ms |
| name:POST /carts | 20.7 ms | 22.3 ms | 22.6 ms | 22.6 ms |
| name:POST /carts/{id} | 16.7 ms | 27.3 ms | 28.0 ms | 28.2 ms |
| name:POST /invoices | 36.2 ms | 38.1 ms | 38.3 ms | 38.3 ms |
| name:POST /users/login | 88.1 ms | 88.1 ms | 88.1 ms | 88.1 ms |
