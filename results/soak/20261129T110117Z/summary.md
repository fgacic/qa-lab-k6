# soak

Soak: average load for 25 minutes; early, middle and late windows each held to the SLO.

Requests: 145464 (92.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:checkout,phase:middle}` | `p(95)<500` |
| pass | `http_req_duration{kind:write,phase:early}` | `p(95)<300` |
| pass | `http_req_duration{kind:write,phase:late}` | `p(95)<300` |
| pass | `http_req_duration{kind:write,phase:middle}` | `p(95)<300` |
| pass | `unexpected_status{phase:early}` | `rate<0.01` |
| pass | `http_req_duration{kind:checkout,phase:late}` | `p(95)<500` |
| pass | `checks` | `rate>0.99` |
| pass | `http_req_duration{kind:checkout,phase:early}` | `p(95)<500` |
| pass | `unexpected_status{phase:middle}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:early}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:early}` | `p(99)<250` |
| pass | `unexpected_status{phase:late}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:middle}` | `p(99)<250` |
| pass | `http_req_duration{kind:read,phase:middle}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:late}` | `p(95)<100` |
| pass | `http_req_duration{kind:read,phase:late}` | `p(99)<250` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 6.4 ms | 12.5 ms | 21.3 ms | 1265.1 ms |
| kind:checkout,phase:early | 13.5 ms | 18.7 ms | 20.7 ms | 26.3 ms |
| kind:checkout,phase:late | 13.7 ms | 18.7 ms | 21.7 ms | 38.5 ms |
| kind:checkout,phase:middle | 15.4 ms | 27.4 ms | 37.7 ms | 78.1 ms |
| kind:read,phase:early | 5.8 ms | 9.1 ms | 11.5 ms | 30.5 ms |
| kind:read,phase:late | 5.6 ms | 9.1 ms | 11.9 ms | 22.7 ms |
| kind:read,phase:middle | 6.5 ms | 11.5 ms | 16.5 ms | 122.5 ms |
| kind:write,phase:early | 7.4 ms | 12.0 ms | 58.6 ms | 70.0 ms |
| kind:write,phase:late | 7.0 ms | 10.9 ms | 57.9 ms | 81.9 ms |
| kind:write,phase:middle | 8.3 ms | 16.4 ms | 59.8 ms | 216.5 ms |
| name:GET /brands | 4.5 ms | 7.8 ms | 11.5 ms | 30.4 ms |
| name:GET /categories/tree | 5.0 ms | 8.3 ms | 12.5 ms | 78.8 ms |
| name:GET /products?filter | 6.5 ms | 10.2 ms | 14.3 ms | 122.5 ms |
| name:GET /products | 6.7 ms | 10.5 ms | 14.7 ms | 93.4 ms |
| name:GET /products/{id} | 6.3 ms | 10.0 ms | 14.0 ms | 32.8 ms |
| name:GET /products/{id}/related | 5.7 ms | 9.3 ms | 13.0 ms | 41.4 ms |
| name:GET /products/search | 5.8 ms | 9.4 ms | 13.0 ms | 120.5 ms |
| name:GET /users/me | 6.2 ms | 10.3 ms | 14.3 ms | 34.3 ms |
| name:POST /carts | 6.2 ms | 9.9 ms | 13.8 ms | 80.2 ms |
| name:POST /carts/{id} | 8.7 ms | 14.7 ms | 20.6 ms | 216.5 ms |
| name:POST /invoices | 14.3 ms | 24.0 ms | 35.4 ms | 78.1 ms |
| name:POST /users/login | 58.4 ms | 67.0 ms | 75.8 ms | 82.5 ms |
