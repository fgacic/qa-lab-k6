# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 76 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `unexpected_status` | `rate==0` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 16.2 ms | 36.1 ms | 135.3 ms | 259.9 ms |
| kind:checkout | 35.6 ms | 37.4 ms | 37.6 ms | 37.6 ms |
| kind:read | 16.4 ms | 28.8 ms | 30.1 ms | 30.6 ms |
| kind:write | 15.9 ms | 81.5 ms | 91.8 ms | 93.8 ms |
| name:GET /brands | 7.7 ms | 8.9 ms | 9.0 ms | 9.0 ms |
| name:GET /categories/tree | 8.6 ms | 10.4 ms | 10.6 ms | 10.6 ms |
| name:GET /products?filter | 26.5 ms | 30.3 ms | 30.5 ms | 30.6 ms |
| name:GET /products | 9.0 ms | 22.5 ms | 23.0 ms | 23.1 ms |
| name:GET /products/{id} | 28.5 ms | 28.8 ms | 28.8 ms | 28.8 ms |
| name:GET /products/{id}/related | 16.2 ms | 16.6 ms | 16.7 ms | 16.7 ms |
| name:GET /products/search | 23.1 ms | 28.0 ms | 28.4 ms | 28.4 ms |
| name:GET /users/me | 9.6 ms | 21.5 ms | 22.6 ms | 22.9 ms |
| name:POST /carts | 21.0 ms | 23.5 ms | 23.6 ms | 23.6 ms |
| name:POST /carts/{id} | 15.2 ms | 20.7 ms | 22.1 ms | 22.5 ms |
| name:POST /invoices | 35.6 ms | 37.4 ms | 37.6 ms | 37.6 ms |
| name:POST /users/login | 93.8 ms | 93.8 ms | 93.8 ms | 93.8 ms |
