#!/usr/bin/env bash
# Prints the host's 1-minute load average, on macOS and on Linux (the CI runner).
if [[ -r /proc/loadavg ]]; then cut -d' ' -f1 /proc/loadavg; else sysctl -n vm.loadavg | awk '{ print $2 }'; fi
