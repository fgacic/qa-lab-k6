# smoke

One VU, every journey in turn: the scripts and the stack work.

Requests: 77 (1.0/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout}` | `p(95)<500` |
| pass | `http_req_duration{kind:read}` | `p(95)<100` |
| pass | `http_req_duration{kind:read}` | `p(99)<250` |
| pass | `http_req_duration{kind:write}` | `p(95)<300` |
| pass | `unexpected_status` | `rate==0` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 16.0 ms | 36.1 ms | 137.0 ms | 277.8 ms |
| kind:checkout | 35.8 ms | 37.2 ms | 37.3 ms | 37.3 ms |
| kind:read | 15.1 ms | 30.5 ms | 31.4 ms | 31.8 ms |
| kind:write | 17.4 ms | 79.4 ms | 90.9 ms | 92.6 ms |
| name:DELETE /carts/{id}/product/{id} | 24.4 ms | 25.4 ms | 25.5 ms | 25.5 ms |
| name:GET /brands | 6.1 ms | 7.1 ms | 7.2 ms | 7.3 ms |
| name:GET /carts/{id} | 12.0 ms | 12.7 ms | 12.8 ms | 12.8 ms |
| name:GET /categories/tree | 7.1 ms | 9.5 ms | 9.7 ms | 9.7 ms |
| name:GET /favorites | 10.5 ms | 10.8 ms | 10.8 ms | 10.9 ms |
| name:GET /invoices | 30.4 ms | 30.5 ms | 30.5 ms | 30.5 ms |
| name:GET /invoices/{id} | 14.5 ms | 15.5 ms | 15.6 ms | 15.6 ms |
| name:GET /products?filter | 28.2 ms | 31.6 ms | 31.8 ms | 31.8 ms |
| name:GET /products | 8.6 ms | 21.0 ms | 21.6 ms | 21.7 ms |
| name:GET /products/{id} | 23.8 ms | 28.9 ms | 29.4 ms | 29.5 ms |
| name:GET /products/{id}/related | 12.6 ms | 12.8 ms | 12.8 ms | 12.8 ms |
| name:GET /products/search | 23.7 ms | 27.3 ms | 27.6 ms | 27.6 ms |
| name:GET /users/me | 18.9 ms | 20.8 ms | 21.0 ms | 21.1 ms |
| name:POST /carts | 21.8 ms | 24.3 ms | 24.3 ms | 24.3 ms |
| name:POST /carts/{id} | 16.9 ms | 27.8 ms | 29.1 ms | 29.4 ms |
| name:POST /invoices | 35.8 ms | 37.2 ms | 37.3 ms | 37.3 ms |
| name:POST /users/login | 92.6 ms | 92.6 ms | 92.6 ms | 92.6 ms |
| name:PUT /carts/{id}/product/quantity | 11.1 ms | 11.1 ms | 11.1 ms | 11.2 ms |
