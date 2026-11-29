# stress

Stress: the journey mix at 2.5× average, latency allowed 4× the SLO, errors not.

Requests: 90212 (183.1/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| pass | `http_req_duration{kind:write,phase:stressed}` | `p(95)<1200` |
| pass | `http_req_duration{kind:checkout,phase:stressed}` | `p(95)<2000` |
| pass | `http_req_duration{kind:read,phase:warm-up}` | `p(95)<100` |
| pass | `unexpected_status{phase:stressed}` | `rate<0.01` |
| pass | `http_req_duration{kind:read,phase:stressed}` | `p(99)<1000` |
| pass | `http_req_duration{kind:read,phase:stressed}` | `p(95)<400` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 8.0 ms | 18.6 ms | 37.6 ms | 440.7 ms |
| kind:checkout,phase:stressed | 19.4 ms | 33.0 ms | 47.7 ms | 79.1 ms |
| kind:read,phase:stressed | 7.7 ms | 16.8 ms | 28.6 ms | 80.4 ms |
| kind:read,phase:warm-up | 7.9 ms | 13.0 ms | 21.6 ms | 42.0 ms |
| kind:write,phase:stressed | 10.3 ms | 24.4 ms | 63.8 ms | 114.3 ms |
| name:GET /brands | 6.2 ms | 13.1 ms | 23.1 ms | 69.3 ms |
| name:GET /categories/tree | 6.5 ms | 14.1 ms | 24.2 ms | 76.1 ms |
| name:GET /products?filter | 7.9 ms | 15.1 ms | 26.6 ms | 100.9 ms |
| name:GET /products | 8.1 ms | 15.3 ms | 28.3 ms | 101.8 ms |
| name:GET /products/{id} | 7.6 ms | 14.9 ms | 27.0 ms | 56.2 ms |
| name:GET /products/{id}/related | 7.3 ms | 15.0 ms | 26.5 ms | 55.3 ms |
| name:GET /products/search | 7.2 ms | 14.0 ms | 26.1 ms | 55.7 ms |
| name:GET /users/me | 7.5 ms | 15.9 ms | 34.9 ms | 103.0 ms |
| name:POST /carts | 7.6 ms | 15.3 ms | 28.1 ms | 114.3 ms |
| name:POST /carts/{id} | 11.5 ms | 21.0 ms | 34.2 ms | 107.7 ms |
| name:POST /invoices | 19.1 ms | 32.1 ms | 46.9 ms | 79.1 ms |
| name:POST /users/login | 62.6 ms | 76.0 ms | 88.7 ms | 105.1 ms |
