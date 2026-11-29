# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `unexpected_status` | `rate==0` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 14.1 ms | 37.7 ms | 128.3 ms | 246.8 ms |
| kind:checkout | 37.5 ms | 38.3 ms | 38.3 ms | 38.3 ms |
| kind:read | 14.0 ms | 28.3 ms | 29.6 ms | 30.0 ms |
| kind:write | 15.9 ms | 77.0 ms | 88.9 ms | 90.8 ms |
| name:DELETE /carts/{id}/product/{id} | 25.2 ms | 25.9 ms | 25.9 ms | 25.9 ms |
| name:GET /brands | 7.1 ms | 7.2 ms | 7.3 ms | 7.3 ms |
| name:GET /carts/{id} | 12.3 ms | 12.7 ms | 12.7 ms | 12.7 ms |
| name:GET /categories/tree | 9.7 ms | 10.3 ms | 10.3 ms | 10.3 ms |
| name:GET /favorites | 10.7 ms | 11.8 ms | 11.9 ms | 11.9 ms |
| name:GET /invoices | 24.3 ms | 29.4 ms | 29.8 ms | 30.0 ms |
| name:GET /invoices/{id} | 14.1 ms | 14.7 ms | 14.7 ms | 14.8 ms |
| name:GET /products?filter | 22.3 ms | 28.8 ms | 29.0 ms | 29.1 ms |
| name:GET /products | 5.9 ms | 22.0 ms | 22.5 ms | 22.6 ms |
| name:GET /products/{id} | 26.1 ms | 27.6 ms | 27.8 ms | 27.8 ms |
| name:GET /products/{id}/related | 13.0 ms | 14.0 ms | 14.1 ms | 14.1 ms |
| name:GET /products/search | 20.5 ms | 28.1 ms | 28.3 ms | 28.3 ms |
| name:GET /users/me | 22.3 ms | 22.9 ms | 22.9 ms | 22.9 ms |
| name:POST /carts | 21.8 ms | 23.4 ms | 23.4 ms | 23.4 ms |
| name:POST /carts/{id} | 15.7 ms | 24.8 ms | 28.6 ms | 29.5 ms |
| name:POST /invoices | 37.5 ms | 38.3 ms | 38.3 ms | 38.3 ms |
| name:POST /users/login | 90.8 ms | 90.8 ms | 90.8 ms | 90.8 ms |
| name:PUT /carts/{id}/product/quantity | 9.2 ms | 11.6 ms | 11.8 ms | 11.9 ms |
