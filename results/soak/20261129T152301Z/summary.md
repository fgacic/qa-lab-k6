# soak

Soak: average load for 25 minutes; early, middle and late windows held to the SLO, middle and late also to the 30 ms drift limit.

Requests: 146031 (94.6/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `unexpected_status{phase:late}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:middle}` | `p(95)<500` |
| pass | `http_req_duration{kind:read,phase:middle}` | `p(95)<30` |
| pass | `http_req_duration{kind:read,phase:middle}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:middle}` | `p(99)<250` |
| pass | `unexpected_status{phase:middle}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:late}` | `p(95)<500` |
| pass | `unexpected_status{phase:early}` | `rate<0.01` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:write,phase:late}` | `p(95)<300` |
| pass | `http_req_duration{kind:write,phase:middle}` | `p(95)<300` |
| pass | `http_req_duration{kind:read,phase:early}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:early}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout,phase:early}` | `p(95)<500` |
| pass | `http_req_duration{kind:write,phase:early}` | `p(95)<300` |
| pass | `http_req_duration{kind:read,phase:late}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:late}` | `p(99)<250` |
| pass | `http_req_duration{kind:read,phase:late}` | `p(95)<30` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 5.6 ms | 9.8 ms | 15.1 ms | 542.2 ms |
| kind:checkout,phase:early | 12.9 ms | 17.2 ms | 18.9 ms | 21.0 ms |
| kind:checkout,phase:late | 13.5 ms | 18.3 ms | 22.7 ms | 25.4 ms |
| kind:checkout,phase:middle | 13.0 ms | 17.5 ms | 20.8 ms | 38.5 ms |
| kind:read,phase:early | 5.4 ms | 8.4 ms | 10.4 ms | 19.0 ms |
| kind:read,phase:late | 5.4 ms | 8.7 ms | 11.5 ms | 26.5 ms |
| kind:read,phase:middle | 5.4 ms | 8.7 ms | 11.1 ms | 23.7 ms |
| kind:write,phase:early | 6.8 ms | 10.9 ms | 57.6 ms | 77.4 ms |
| kind:write,phase:late | 6.8 ms | 10.8 ms | 56.6 ms | 72.4 ms |
| kind:write,phase:middle | 6.7 ms | 10.7 ms | 57.5 ms | 75.3 ms |
| name:DELETE /carts/{id}/product/{id} | 6.9 ms | 9.8 ms | 12.7 ms | 24.9 ms |
| name:GET /brands | 4.1 ms | 5.4 ms | 7.0 ms | 15.0 ms |
| name:GET /carts/{id} | 5.6 ms | 7.8 ms | 9.7 ms | 15.0 ms |
| name:GET /categories/tree | 4.5 ms | 6.2 ms | 8.0 ms | 18.9 ms |
| name:GET /favorites | 5.4 ms | 7.2 ms | 8.8 ms | 14.1 ms |
| name:GET /invoices | 9.7 ms | 13.6 ms | 16.4 ms | 29.7 ms |
| name:GET /invoices/{id} | 8.5 ms | 10.8 ms | 12.9 ms | 18.3 ms |
| name:GET /products?filter | 5.8 ms | 8.4 ms | 10.8 ms | 29.6 ms |
| name:GET /products | 6.1 ms | 8.6 ms | 10.7 ms | 26.5 ms |
| name:GET /products/{id} | 5.7 ms | 8.3 ms | 10.5 ms | 27.4 ms |
| name:GET /products/{id}/related | 5.1 ms | 7.3 ms | 9.1 ms | 22.7 ms |
| name:GET /products/search | 5.2 ms | 7.6 ms | 9.7 ms | 27.5 ms |
| name:GET /users/me | 5.5 ms | 8.0 ms | 9.8 ms | 25.7 ms |
| name:POST /carts | 5.4 ms | 7.8 ms | 9.8 ms | 25.6 ms |
| name:POST /carts/{id} | 7.7 ms | 11.0 ms | 13.3 ms | 30.5 ms |
| name:POST /invoices | 13.1 ms | 17.7 ms | 21.1 ms | 38.5 ms |
| name:POST /users/login | 56.8 ms | 67.1 ms | 77.5 ms | 90.4 ms |
| name:PUT /carts/{id}/product/quantity | 5.9 ms | 8.1 ms | 10.0 ms | 14.1 ms |
