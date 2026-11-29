#!/usr/bin/env bash
# Downloads the trend history published on GitHub Pages (scripts/trend.mjs) to the given file, for the next run to
# extend. Missing or unreadable history (the first run, Pages not set up yet) leaves an empty file: a fresh start.
# usage: scripts/fetch-history.sh <out file>
set -uo pipefail
out="${1:?usage: fetch-history.sh <out file>}"
owner="${GITHUB_REPOSITORY_OWNER:-fgacic}"
repo="${GITHUB_REPOSITORY:-fgacic/qa-lab-k6}"
url="https://$(echo "$owner" | tr '[:upper:]' '[:lower:]').github.io/${repo#*/}/history/history.jsonl"
if curl -fsSL --max-time 20 "$url" -o "$out"; then
  echo "history: $(grep -c . "$out") earlier run(s) from $url"
else
  echo "history: none published yet at $url; starting one"
  : > "$out"
fi
