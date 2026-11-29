# average

Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.

Requests: 31799 (78.9/s). Unexpected status: 0.00%. Checks passed: 100.00%.

| result | metric | threshold |
|---|---|---|
| **FAIL** | `http_req_duration{kind:read,phase:steady}` | `p(95)<100` |
| **FAIL** | `http_req_duration{kind:read,phase:steady}` | `p(99)<250` |
| pass | `unexpected_status{phase:steady}` | `rate<0.01` |
| **FAIL** | `http_req_duration{kind:checkout,phase:steady}` | `p(95)<500` |
| **FAIL** | `http_req_duration{kind:write,phase:steady}` | `p(95)<300` |
| pass | `checks` | `rate>0.99` |

| requests | median | p95 | p99 | max |
|---|---|---|---|---|
| expected_response:true | 10.6 ms | 449.2 ms | 897.3 ms | 1293.2 ms |
| kind:checkout,phase:steady | 100.4 ms | 612.0 ms | 1042.6 ms | 1265.2 ms |
| kind:read,phase:steady | 23.8 ms | 465.3 ms | 935.7 ms | 1235.8 ms |
| kind:write,phase:steady | 13.8 ms | 516.9 ms | 945.6 ms | 1293.2 ms |
| name:GET /brands | 6.1 ms | 410.1 ms | 863.2 ms | 1221.2 ms |
| name:GET /categories/tree | 7.1 ms | 415.3 ms | 878.3 ms | 1131.4 ms |
| name:GET /products?filter | 10.1 ms | 425.3 ms | 845.2 ms | 1235.8 ms |
| name:GET /products | 9.4 ms | 450.9 ms | 946.1 ms | 1228.8 ms |
| name:GET /products/{id} | 9.1 ms | 461.2 ms | 966.6 ms | 1157.6 ms |
| name:GET /products/{id}/related | 8.2 ms | 432.0 ms | 884.2 ms | 1123.2 ms |
| name:GET /products/search | 8.6 ms | 452.3 ms | 939.5 ms | 1186.5 ms |
| name:GET /users/me | 10.4 ms | 439.7 ms | 640.8 ms | 1071.4 ms |
| name:POST /carts | 8.3 ms | 475.7 ms | 920.6 ms | 1227.6 ms |
| name:POST /carts/{id} | 11.4 ms | 482.6 ms | 884.1 ms | 1248.3 ms |
| name:POST /invoices | 82.1 ms | 574.0 ms | 1015.4 ms | 1265.2 ms |
| name:POST /users/login | 71.0 ms | 699.8 ms | 1072.2 ms | 1160.6 ms |
