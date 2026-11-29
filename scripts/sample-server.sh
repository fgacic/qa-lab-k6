#!/usr/bin/env bash
# Samples the server side while a scenario runs, every INTERVAL seconds, until killed:
#   docker-stats.csv  CPU % and memory per container of the stack (100% = one core)
#   mariadb.csv       cumulative counters from SHOW GLOBAL STATUS (queries, slow queries, threads running)
#   cache.csv         how many entries the API's file cache holds: it drops to ~1 on every product write (API-09)
#   host.csv          the host's 1-minute load and k6's own CPU %, to tell "the local machine is the limit" from "the API is"
# Every line starts with a Unix timestamp, so scripts/timeline.mjs can line it up with k6's own timeline.
set -uo pipefail
cd "$(dirname "$0")/.."
out="${1:?usage: sample-server.sh <results dir>}"
interval="${INTERVAL:-2}"
project=toolshop-k6-lab
db="${project}-mariadb-1"
api="${project}-laravel-api-1"

echo "ts,container,cpu_pct,mem_mib" > "$out/docker-stats.csv"
echo "ts,questions,slow_queries,threads_running,threads_connected" > "$out/mariadb.csv"
echo "ts,load1,k6_cpu_pct" > "$out/host.csv"
echo "ts,cache_files" > "$out/cache.csv"

to_mib() { # docker prints 12.3MiB / 1.2GiB / 512KiB
  awk -v v="$1" 'BEGIN { n = v + 0; if (v ~ /GiB/) n *= 1024; else if (v ~ /KiB/) n /= 1024; printf "%.1f", n }'
}

while :; do
  ts=$(date +%s)
  docker stats --no-stream --format '{{.Name}},{{.CPUPerc}},{{.MemUsage}}' \
    $(docker ps --filter "label=com.docker.compose.project=$project" -q) 2>/dev/null |
    while IFS=, read -r name cpu mem; do
      echo "$ts,${name#"$project"-},${cpu%\%},$(to_mib "${mem%% *}")"
    done >> "$out/docker-stats.csv"
  docker exec "$db" mysql -uroot -proot -N -B -e \
    "SHOW GLOBAL STATUS WHERE Variable_name IN ('Questions','Slow_queries','Threads_running','Threads_connected')" 2>/dev/null |
    awk -v ts="$ts" '{ v[$1] = $2 } END { printf "%s,%s,%s,%s,%s\n", ts, v["Questions"], v["Slow_queries"], v["Threads_running"], v["Threads_connected"] }' \
    >> "$out/mariadb.csv"
  echo "$ts,$(docker exec "$api" sh -c 'find storage/framework/cache/data -type f | wc -l' 2>/dev/null | tr -d ' ')" >> "$out/cache.csv"
  load1=$(scripts/load1.sh)
  k6cpu=$(ps -A -o %cpu=,comm= | awk '$2 ~ /(^|\/)k6$/ { s += $1 } END { printf "%.1f", s + 0 }')
  echo "$ts,$load1,$k6cpu" >> "$out/host.csv"
  sleep "$interval"
done
