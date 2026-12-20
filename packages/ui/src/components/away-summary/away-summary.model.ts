import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AwayItem, AwayItemKind, AwaySummaryLabels } from "./away-summary.types.js";

export const DEFAULT_AWAY_LABELS: AwaySummaryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "离开期间",
  needsYou: (n) => `${n} 项待决定`,
  failed: (n) => `${n} 项失败`,
  done: (n) => `${n} 项已完成`,
  kindNeedsYou: "待决定",
  kindFailed: "失败",
  kindDone: "已完成",
  actionNeedsYou: "去决定",
  actionFailed: "重试",
  actionDone: "查看",
  showMore: (n) => `展开其余 ${n} 项`,
  showLess: "收起",
  dismiss: "知道了",
  divider: (when, total) => `离开 ${when} · ${total} 条动态`,
  sinceClock: (time) => `自 ${time} 起`,
  empty: "离开期间暂无新动态",
};

export function mergeAwayLabels(custom?: Partial<AwaySummaryLabels>): AwaySummaryLabels {
  if (!custom) return DEFAULT_AWAY_LABELS;
  return { ...DEFAULT_AWAY_LABELS, ...custom };
}

export function toTimestamp(value: Date | number | string): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDurationText(diffMin: number): string {
  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin} 分钟`;
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  if (hours < 24) return mins > 0 ? `${hours} 小时 ${mins} 分` : `${hours} 小时`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days} 天 ${remHours} 小时` : `${days} 天`;
}

export function formatAwayTime(
  since: Date | number | string | undefined,
  nowMs: number,
  timeStyle: "duration" | "clock",
  labels: AwaySummaryLabels,
  formatDate?: (since: Date, now: Date) => string,
): string {
  if (since === undefined) return "";
  const sinceMs = toTimestamp(since);
  if (formatDate) return formatDate(new Date(sinceMs), new Date(nowMs));
  if (timeStyle === "clock") {
    const d = new Date(sinceMs);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return labels.sinceClock(`${hh}:${mm}`);
  }
  const diffMin = Math.max(0, Math.floor((nowMs - sinceMs) / 60_000));
  return formatDurationText(diffMin);
}

export function sortAwayItems(items: readonly AwayItem[]): AwayItem[] {
  const needs: AwayItem[] = [];
  const failed: AwayItem[] = [];
  const done: AwayItem[] = [];
  for (const item of items) {
    if (item.kind === "needs-you") needs.push(item);
    else if (item.kind === "failed") failed.push(item);
    else done.push(item);
  }
  return [...needs, ...failed, ...done];
}

export function countAwayKinds(items: readonly AwayItem[]) {
  let needsYou = 0;
  let failed = 0;
  let done = 0;
  for (const item of items) {
    if (item.kind === "needs-you") needsYou += 1;
    else if (item.kind === "failed") failed += 1;
    else done += 1;
  }
  return { needsYou, failed, done };
}

export function kindLabelText(kind: AwayItemKind, labels: AwaySummaryLabels): string {
  if (kind === "needs-you") return labels.kindNeedsYou;
  if (kind === "failed") return labels.kindFailed;
  return labels.kindDone;
}

export function itemActionLabel(item: AwayItem, labels: AwaySummaryLabels): string | null {
  if (item.action === false) return null;
  if (typeof item.action === "string") return item.action;
  if (item.kind === "needs-you") return labels.actionNeedsYou;
  if (item.kind === "failed") return labels.actionFailed;
  return labels.actionDone;
}
