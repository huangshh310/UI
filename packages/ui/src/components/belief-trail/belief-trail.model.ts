import type { BeliefSource, BeliefTrailProps } from "./belief-trail.types.js";

export type TrailLabels = NonNullable<BeliefTrailProps["labels"]>;
export type TrailAgent = NonNullable<BeliefTrailProps["agent"]>;
export type TrailTone = "up" | "down" | "even";

const beliefPercent = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

function beliefVerdict(value: number, labels: TrailLabels) {
  const tone: TrailTone = value > 55 ? "up" : value < 45 ? "down" : "even";
  const answer = tone === "even" ? "待定" : tone === "up" ? labels.yes : labels.no;
  return { tone, text: `${answer} · ${Math.max(value, 100 - value)}%` };
}

export function beliefPlan(
  sources: readonly BeliefSource[],
  expected: number,
  prior: number,
  labels: TrailLabels,
) {
  const count = Math.max(sources.length, Number.isFinite(expected) ? Math.floor(expected) : 0);
  let previous = beliefPercent(prior);
  let read = 0;
  const rows = sources.map((source) => {
    const from = previous;
    const pending = source.belief === undefined;
    if (source.belief !== undefined) {
      previous = beliefPercent(source.belief);
      read++;
    }
    const delta = previous - from;
    const tone: TrailTone = delta > 0 ? "up" : delta < 0 ? "down" : "even";
    return { source, from, value: previous, delta, tone, pending };
  });
  const verdict = count > 0 && read === count ? beliefVerdict(previous, labels) : null;
  const status = verdict?.text ?? (count ? `阅读中 ${read + 1}/${count}` : "等待资料");
  return { rows, count, read, verdict, status };
}

export type TrailPlan = ReturnType<typeof beliefPlan>;
export type TrailRow = TrailPlan["rows"][number];
