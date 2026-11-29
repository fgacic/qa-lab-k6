# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (0.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status` | `rate==0` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 15.0 ms | 32.4 ms | 128.6 ms | 253.0 ms |
| kind:checkout | 32.0 ms | 34.0 ms | 34.2 ms | 34.2 ms |
| kind:read | 13.8 ms | 27.5 ms | 29.1 ms | 30.0 ms |
| kind:write | 16.2 ms | 81.8 ms | 89.0 ms | 89.4 ms |
| name:DELETE /carts/{id}/product/{id} | 24.7 ms | 25.5 ms | 25.5 ms | 25.6 ms |
| name:GET /brands | 7.5 ms | 7.7 ms | 7.7 ms | 7.7 ms |
| name:GET /carts/{id} | 12.0 ms | 12.7 ms | 12.8 ms | 12.8 ms |
| name:GET /categories/tree | 9.8 ms | 9.9 ms | 9.9 ms | 9.9 ms |
| name:GET /favorites | 10.1 ms | 11.9 ms | 12.1 ms | 12.1 ms |
| name:GET /invoices | 18.9 ms | 22.6 ms | 23.0 ms | 23.0 ms |
| name:GET /invoices/{id} | 13.7 ms | 13.8 ms | 13.8 ms | 13.8 ms |
| name:GET /products?filter | 22.7 ms | 29.0 ms | 29.8 ms | 30.0 ms |
| name:GET /products | 6.2 ms | 21.0 ms | 21.8 ms | 22.0 ms |
| name:GET /products/{id} | 21.9 ms | 27.0 ms | 27.5 ms | 27.6 ms |
| name:GET /products/{id}/related | 10.9 ms | 14.5 ms | 14.9 ms | 15.0 ms |
| name:GET /products/search | 20.6 ms | 26.8 ms | 27.5 ms | 27.7 ms |
| name:GET /users/me | 20.9 ms | 22.1 ms | 22.2 ms | 22.3 ms |
| name:POST /carts | 18.7 ms | 23.2 ms | 23.4 ms | 23.4 ms |
| name:POST /carts/{id} | 16.1 ms | 26.1 ms | 29.4 ms | 30.2 ms |
| name:POST /invoices | 32.0 ms | 34.0 ms | 34.2 ms | 34.2 ms |
| name:POST /users/login | 87.6 ms | 87.6 ms | 87.6 ms | 87.6 ms |
| name:PUT /carts/{id}/product/quantity | 10.8 ms | 12.4 ms | 12.5 ms | 12.6 ms |
