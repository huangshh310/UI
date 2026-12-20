/**
 * AgentTimeSplit 的耗时格式化、刻度分配与默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentTimeSplitLabels, TimeSlice } from "./agent-time-split.types.js";
import { splitColor } from "./agent-time-split.variants.js";

export const DEFAULT_AGENT_TIME_SPLIT_LABELS: AgentTimeSplitLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无耗时数据",
  title: "Agent Time Split",
  action: "打开",
  listLabel: (title, total) => (title ? `${title}：${total}` : total),
};

export function splitDuration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

// 先保留最小可见刻度，再按实际占比与已分配数量的差值逐个补齐。
function distributeTime(shares: number[], size: number, minimum: number) {
  const counts = shares.map((share) => (share > 0 ? minimum : 0));
  let remaining = size - counts.reduce((a, b) => a + b, 0);
  while (remaining > 0) {
    let best = 0;
    for (let i = 1; i < shares.length; i++) {
      if (shares[i]! * size - counts[i]! > shares[best]! * size - counts[best]!) best = i;
    }
    counts[best] = counts[best]! + 1;
    remaining--;
  }
  return counts;
}

export function splitTime(
  slices: readonly TimeSlice[],
  ticks: number,
  format: (ms: number) => string,
  palette?: readonly string[],
) {
  const times = slices.map((s) => (Number.isFinite(s.ms) ? Math.max(0, s.ms) : 0));
  const total = times.reduce((a, b) => a + b, 0);
  const positive = times.reduce((count, t) => count + Number(t > 0), 0);
  const size = Math.min(
    160,
    Math.max(12, positive, Number.isFinite(ticks) ? Math.round(ticks) : 60),
  );
  const shares = times.map((ms) => (total ? ms / total : 0));
  const counts = distributeTime(shares, total ? size : 0, positive <= size ? 1 : 0);
  const percent = distributeTime(shares, total ? 100 : 0, 0);
  const parts = slices.map((slice, index) => ({
    id: slice.id,
    label: slice.label,
    slice,
    color: slice.color ?? palette?.[index] ?? splitColor(index),
    time: format(times[index]!),
    count: counts[index]!,
    percent: percent[index]!,
  }));
  return { parts, total: format(total), size };
}

export type SplitPart = ReturnType<typeof splitTime>["parts"][number];
