import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { BeliefTrailAgent, BeliefTrailItem, BeliefTrailLabels } from "./belief-trail.types.js";

export type TrailAgent = BeliefTrailAgent | undefined;
export type TrailTone = "up" | "down" | "even";

export const DEFAULT_BELIEF_TRAIL_LABELS: BeliefTrailLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无资料",
  title: "判断轨迹",
  no: "否",
  yes: "是",
  undecided: "待定",
  verdict: (answer, percent) => `${answer} · ${percent}%`,
  reading: (current, total) => `阅读中 ${current}/${total}`,
  waiting: "等待资料",
  entryReading: "正在阅读",
  entryRead: "已读",
  conclusion: "结论",
  entryDetail: (shift, yes, value, note) =>
    `，变化 ${shift} 个百分点，${yes}的概率为 ${value}%。${note ?? ""}`,
};

const beliefPercent = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

function beliefVerdict(value: number, labels: BeliefTrailLabels) {
  const tone: TrailTone = value > 55 ? "up" : value < 45 ? "down" : "even";
  const answer = tone === "even" ? labels.undecided : tone === "up" ? labels.yes : labels.no;
  return { tone, text: labels.verdict(answer, Math.max(value, 100 - value)) };
}

export function beliefPlan(
  sources: readonly BeliefTrailItem[],
  expected: number,
  prior: number,
  labels: BeliefTrailLabels,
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
  const status = verdict?.text ?? (count ? labels.reading(read + 1, count) : labels.waiting);
  return { rows, count, read, verdict, status };
}

export type TrailPlan = ReturnType<typeof beliefPlan>;
export type TrailRow = TrailPlan["rows"][number];
