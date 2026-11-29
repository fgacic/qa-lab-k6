#!/usr/bin/env bash
# shellcheck disable=SC2154 # scenario, run_id and load_guard are set by the caller (run.sh)
# Sourced by scripts/run.sh (and testable on its own): writes <dir>/meta.json at the start of a run, and finishes it afterwards.
# Needs: scenario, run_id, load_guard (the guard's verdict, a string) and the k6 args in "$@" of write_meta.

# "<sha>" for a clean tree, "<sha>-dirty" when tracked files differ from HEAD or scripts are untracked (results/ is ignored:
# the run's own output directory is always untracked).
lab_commit() {
  local d
  d="$(git describe --always --dirty 2>/dev/null || echo none)"
  if [[ "$d" != none && "$d" != *-dirty ]] && ! lab_tree_clean; then d="${d}-dirty"; fi
  echo "$d"
}
lab_tree_clean() {
  [[ -z "$(git status --porcelain -- . ':!results' 2>/dev/null)" ]] && git rev-parse HEAD >/dev/null 2>&1
}

# usage: write_meta <dir> [k6 args...]
write_meta() {
  local dir="$1"; shift
  local machine clean
  # The device model is deliberately not recorded (the results are public): only where a run happened, and its CPU and
  # memory counts, which are what reading the numbers needs.
  if [[ -n "${CI:-}" ]]; then machine="GitHub Actions runner"; else machine="local machine"; fi
  clean=false; lab_tree_clean && clean=true
  cat > "$dir/meta.json" <<JSON
{
  "scenario": "$scenario",
  "run_id": "$run_id",
  "started_utc": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "machine": "$machine",
  "host": "$( [[ -n "${CI:-}" ]] && echo "GitHub Actions runner (shared)" || echo "local machine" )",
  "host_cpus": $(getconf _NPROCESSORS_ONLN),
  "docker_cpus": $(docker info --format '{{.NCPU}}'),
  "docker_mem_gib": $(docker info --format '{{.MemTotal}}' | awk '{ printf "%.1f", $1 / 1073741824 }'),
  "load1_at_start": $(scripts/load1.sh),
  "load_guard": "$load_guard",
  "k6": "$(k6 version | head -1 | awk '{ print $2 }')",
  "toolshop_ref": "$(grep '^TOOLSHOP_REF=' toolshop.config | cut -d= -f2)",
  "lab_commit": "$(lab_commit)",
  "lab_tree_clean": $clean,
  "k6_args": "$*"
}
JSON
}

# After the run: the load at the end and whether k6 produced report.html (it skips it for runs too short to chart).
finish_meta() {
  local dir="$1"
  # shellcheck disable=SC2016 # the JS is meant to be literal
  node -e '
    const fs = require("fs");
    const [dir, load] = process.argv.slice(1);
    const f = `${dir}/meta.json`;
    const m = JSON.parse(fs.readFileSync(f, "utf8"));
    m.load1_at_end = Number(load);
    m.report_html = fs.existsSync(`${dir}/report.html`);
    fs.writeFileSync(f, JSON.stringify(m, null, 2) + "\n");
  ' "$dir" "$(scripts/load1.sh)"
  if [[ ! -f "$dir/report.html" ]]; then
    echo "no report.html: k6 skips the HTML report for runs too short to chart"
  fi
}
