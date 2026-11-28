// Phases of a run (warm-up, steady, spike, recovery, …) as a `phase` tag on every metric, so a threshold can judge one
// phase alone (e.g. "p95 is back inside the SLO during recovery") and the timeline can report each phase.
import exec from 'k6/execution';

const UNIT_S = { h: 3600, m: 60, s: 1 };
/** '1m30s' → 90. */
export function seconds(duration) {
  let total = 0;
  for (const [, n, unit] of duration.matchAll(/(\d+(?:\.\d+)?)([hms])/g)) total += Number(n) * UNIT_S[unit];
  return total;
}

/**
 * Turns stages that carry a `phase` name into k6 stages plus a function that tags the current iteration with its
 * phase. Phases follow the clock from `startedAt` (the end of setup), the same clock the stages run on.
 */
export function phasedStages(list) {
  const stages = list.map(({ duration, target }) => ({ duration, target }));
  let end = 0;
  const bounds = list.map(({ duration, phase }) => ({ phase, end: (end += seconds(duration)) }));
  return {
    stages,
    totalSeconds: end,
    tagPhase(startedAt) {
      const elapsed = (Date.now() - startedAt) / 1000;
      const current = bounds.find((b) => elapsed < b.end) || bounds[bounds.length - 1];
      exec.vu.metrics.tags.phase = current.phase;
      return current.phase;
    },
  };
}

/** Tags every metric of this VU with a fixed phase: for scenarios that are one phase each. */
export function tagPhase(phase) {
  exec.vu.metrics.tags.phase = phase;
}
