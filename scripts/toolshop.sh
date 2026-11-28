#!/usr/bin/env bash
# Start, seed, reseed, restart or stop the self-hosted Toolshop API this lab loads (docker-compose.yml).
# Every request the scenarios send goes here, to 127.0.0.1:8093, never to a site we don't run.
set -euo pipefail
cd "$(dirname "$0")/.."

# The load tests never forge tokens, so compose reads the committed toolshop.config as its env file directly.
compose() { docker compose --env-file toolshop.config "$@"; }
ref() { grep '^TOOLSHOP_REF=' toolshop.config | cut -d= -f2; }

# Fresh data and an empty cache: the API caches product lists in a file store, and a cache that survives a reseed
# serves ids that no longer exist. Between measured runs this also gives every run the same cold start.
seed() {
  echo "Seeding the database (migrate:fresh --seed) and clearing the cache…"
  compose exec -T laravel-api php artisan migrate:fresh --seed --force
  compose exec -T laravel-api php artisan cache:clear
}

# Build only what is missing: the images take minutes to build and the local tags are shared with the sister labs.
# CI builds them beforehand with a layer cache and sets TOOLSHOP_BUILD=0.
need_build() {
  [[ "${TOOLSHOP_BUILD:-auto}" == "0" ]] && return 1
  [[ "${TOOLSHOP_BUILD:-auto}" == "1" ]] && return 0
  local r; r="$(ref)"
  ! docker image inspect "qa-lab/toolshop-api:$r" >/dev/null 2>&1 || ! docker image inspect "qa-lab/toolshop-web:$r" >/dev/null 2>&1
}

case "${1:-up}" in
  up)
    if need_build; then compose build; fi
    compose up -d --wait
    seed
    node scripts/wait-for-api.mjs
    ;;
  reseed)
    seed
    node scripts/wait-for-api.mjs
    ;;
  restart)
    # A restart of php-fpm and nginx empties opcache and the workers too; used before the cold-start measurement.
    compose restart laravel-api web
    compose up -d --wait
    seed
    node scripts/wait-for-api.mjs
    ;;
  down)
    compose down --volumes --remove-orphans
    ;;
  *)
    echo "usage: $0 up|reseed|restart|down" >&2
    exit 2
    ;;
esac
