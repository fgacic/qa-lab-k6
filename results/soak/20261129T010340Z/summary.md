# soak

Soak: average load for 25 minutes; early, middle and late windows each held to the SLO.

Requests: 145403 (94.4/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout,phase:middle}` | `p(95)<500` |
| pass | `http_req_duration{kind:read,phase:middle}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:middle}` | `p(99)<250` |
| pass | `http_req_duration{kind:checkout,phase:late}` | `p(95)<500` |
| pass | `unexpected_status{phase:late}` | `rate<0.01` |
| pass | `http_req_duration{kind:write,phase:early}` | `p(95)<300` |
| pass | `http_req_duration{kind:checkout,phase:early}` | `p(95)<500` |
| pass | `http_req_duration{kind:read,phase:late}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:late}` | `p(99)<250` |
| pass | `unexpected_status{phase:early}` | `rate<0.01` |
| pass | `http_req_duration{kind:write,phase:middle}` | `p(95)<300` |
| pass | `http_req_duration{kind:write,phase:late}` | `p(95)<300` |
| pass | `unexpected_status{phase:middle}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:early}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:early}` | `p(99)<250` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 7.5 ms | 13.2 ms | 20.3 ms | 476.8 ms |
| kind:checkout,phase:early | 18.4 ms | 24.9 ms | 31.4 ms | 70.3 ms |
| kind:checkout,phase:late | 16.0 ms | 22.0 ms | 25.5 ms | 28.8 ms |
| kind:checkout,phase:middle | 17.4 ms | 23.8 ms | 28.5 ms | 67.0 ms |
| kind:read,phase:early | 7.7 ms | 12.2 ms | 15.8 ms | 48.8 ms |
| kind:read,phase:late | 6.5 ms | 10.7 ms | 14.1 ms | 30.5 ms |
| kind:read,phase:middle | 7.1 ms | 11.5 ms | 15.5 ms | 60.9 ms |
| kind:write,phase:early | 10.0 ms | 15.8 ms | 62.4 ms | 81.7 ms |
| kind:write,phase:late | 8.4 ms | 13.4 ms | 59.6 ms | 76.5 ms |
| kind:write,phase:middle | 9.1 ms | 14.7 ms | 61.1 ms | 84.8 ms |
| name:GET /brands | 5.7 ms | 7.8 ms | 10.9 ms | 29.1 ms |
| name:GET /categories/tree | 6.1 ms | 8.6 ms | 11.9 ms | 39.0 ms |
| name:GET /products?filter | 7.6 ms | 10.4 ms | 13.8 ms | 45.2 ms |
| name:GET /products | 7.9 ms | 10.4 ms | 13.7 ms | 48.8 ms |
| name:GET /products/{id} | 7.5 ms | 10.4 ms | 14.0 ms | 37.1 ms |
| name:GET /products/{id}/related | 6.9 ms | 9.9 ms | 13.3 ms | 39.8 ms |
| name:GET /products/search | 6.8 ms | 9.5 ms | 12.7 ms | 40.7 ms |
| name:GET /users/me | 7.3 ms | 9.9 ms | 13.1 ms | 30.1 ms |
| name:POST /carts | 7.4 ms | 10.0 ms | 13.1 ms | 56.0 ms |
| name:POST /carts/{id} | 10.6 ms | 14.8 ms | 19.9 ms | 70.0 ms |
| name:POST /invoices | 17.5 ms | 24.0 ms | 29.2 ms | 70.3 ms |
| name:POST /users/login | 61.1 ms | 67.4 ms | 75.7 ms | 84.8 ms |
