/**
 * FallbackChain 的数据推导与几何计算：格式化、默认文案、状态汇总、路径与进度格。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  FallbackAttempt,
  FallbackAttemptStatus,
  FallbackChainLabels,
} from "./fallback-chain.types.js";

export const fbkBlockCount = 32;
export const fbkRowHeight = 60;
export const fbkRowGap = 10;

export const DEFAULT_FALLBACK_CHAIN_LABELS: FallbackChainLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无模型尝试记录",
  request: "请求",
  response: "响应",
  modelsListAria: "按尝试顺序排列的模型列表",
  timeAria: "当前总耗时",
  costAria: "当前总费用",
  retryAll: "重试",
  attemptProgress: (current, total) => `尝试 ${current} / ${total}`,
  summaryEmpty: "无可用模型",
  summaryWaiting: "等待中",
  summaryAnswered: "已响应",
  summaryFailed: "全部失败",
  summarySkipped: "全部跳过",
  statusWaiting: "等待中",
  statusUpNext: "下一个",
  statusTrying: "请求中…",
  statusFailed: "失败",
  statusAnswered: "已响应",
  statusAnsweredWithNote: (note) => `已响应 · ${note}`,
  statusSkipped: "无需尝试",
  badgeWaiting: "等待中",
  badgeTrying: "请求中",
  badgeFailed: "失败",
  badgeAnswered: "已响应",
  badgeSkipped: "无需尝试",
  responsePending: "等待中",
  responseDelivered: "已送达",
  responseFailed: "失败",
  responseReady: "已就绪",
  responseWaitingSub: "等待中…",
  responseFailedSub: "失败",
  responseWaitingDesc: "等待模型返回",
  responseFailedDesc: "没有模型成功响应",
  responseFromModel: (model) => `来自 ${model}`,
  triedOfTotal: (tried, total) => `${tried} / ${total}`,
  fieldModel: "模型",
  fieldTime: "耗时",
  fieldCost: "费用",
  fieldWhy: "原因",
  fieldTriedSoFar: "已尝试",
  fieldTotalTime: "总耗时",
  fieldTotalCost: "总费用",
  fieldAttempts: "尝试次数",
  fieldOutput: "输出",
  timeUpTo: (timeout) => `上限 ${timeout}`,
  timeElapsedOf: (elapsed, timeout) => `${elapsed} / ${timeout}`,
};

export interface FallbackChainView {
  labels: FallbackChainLabels;
  formatDuration: (ms: number) => string;
  formatCost: (value: number) => string;
}

export const fbkFormatDuration = (ms: number) => {
  if (!Number.isFinite(ms) || ms <= 0) return "0ms";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  const minutes = Math.floor(ms / 60_000);
  const seconds = (ms % 60_000) / 1000;
  return `${minutes}m ${seconds.toFixed(0)}s`;
};

export const fbkFormatCost = (cost: number | undefined) => {
  if (cost === undefined || !Number.isFinite(cost) || cost <= 0) return "$0";
  if (cost < 0.0001) return "<$0.0001";
  const digits = cost < 0.01 ? 4 : cost < 1 ? 3 : 2;
  return `$${cost.toFixed(digits).replace(/0+$/, "").replace(/\.$/, "")}`;
};

export const fbkAttemptMs = (attempt: FallbackAttempt, now: number, startedAt?: number): number => {
  if (attempt.duration !== undefined && Number.isFinite(attempt.duration)) {
    return Math.max(0, attempt.duration);
  }
  if (attempt.status === "waiting" || attempt.status === "skipped") return 0;
  const start = attempt.startedAt ?? startedAt;
  return start !== undefined && Number.isFinite(now) ? Math.max(0, now - start) : 0;
};

export const fbkAttemptStatusText = (
  attempt: FallbackAttempt,
  isNext: boolean,
  labels: FallbackChainLabels = DEFAULT_FALLBACK_CHAIN_LABELS,
) => {
  if (attempt.status === "failed") return attempt.reason?.trim() || labels.statusFailed;
  if (attempt.status === "answered") {
    return attempt.note ? labels.statusAnsweredWithNote(attempt.note) : labels.statusAnswered;
  }
  if (attempt.status === "trying") return labels.statusTrying;
  if (attempt.status === "skipped") return labels.statusSkipped;
  return isNext ? labels.statusUpNext : labels.statusWaiting;
};

export const fbkTriedCount = (attempts: readonly FallbackAttempt[]) =>
  attempts.filter(
    ({ status }) => status === "trying" || status === "failed" || status === "answered",
  ).length;

export type FbkSummaryState = "empty" | "waiting" | "trying" | "answered" | "failed" | "skipped";

export const fbkSummaryState = (attempts: readonly FallbackAttempt[]): FbkSummaryState => {
  if (attempts.length === 0) return "empty";
  if (attempts.some(({ status }) => status === "trying")) return "trying";
  if (attempts.some(({ status }) => status === "answered")) return "answered";
  if (attempts.some(({ status }) => status === "failed")) {
    return attempts.every(({ status }) => status === "failed" || status === "skipped")
      ? "failed"
      : "waiting";
  }
  return attempts.every(({ status }) => status === "skipped") ? "skipped" : "waiting";
};

export const fbkTryingIndex = (attempts: readonly FallbackAttempt[]) =>
  attempts.findIndex(({ status }) => status === "trying");

export const fbkNextWaitingIndex = (attempts: readonly FallbackAttempt[], trying: number) => {
  if (trying < 0) return -1;
  for (let index = trying + 1; index < attempts.length; index += 1) {
    if (attempts[index]!.status === "waiting") return index;
  }
  return -1;
};

export const fbkTotals = (
  attempts: readonly FallbackAttempt[],
  now: number,
  starts: ReadonlyMap<string, number>,
) => {
  let time = 0;
  let cost = 0;
  for (const attempt of attempts) {
    if (attempt.status === "waiting" || attempt.status === "skipped") continue;
    time += fbkAttemptMs(attempt, now, starts.get(attempt.id));
    if (attempt.cost !== undefined && Number.isFinite(attempt.cost)) cost += attempt.cost;
  }
  return { time, cost };
};

export const fbkBlocksOn = (attempt: FallbackAttempt, ms: number) => {
  if (attempt.status === "waiting" || attempt.status === "skipped") return 0;
  if (!attempt.timeout || attempt.timeout <= 0) {
    return attempt.status === "trying" ? 0 : fbkBlockCount;
  }
  return Math.round(Math.min(1, Math.max(0, ms / attempt.timeout)) * fbkBlockCount);
};

export const fbkTimeRow = (attempt: FallbackAttempt, ms: number, view: FallbackChainView) => {
  if (attempt.status === "waiting" || attempt.status === "skipped") {
    return attempt.timeout ? view.labels.timeUpTo(view.formatDuration(attempt.timeout)) : "–";
  }
  const elapsed = attempt.status === "trying" || attempt.duration || attempt.startedAt ? ms : 0;
  if (attempt.timeout) {
    return view.labels.timeElapsedOf(
      view.formatDuration(elapsed),
      view.formatDuration(attempt.timeout),
    );
  }
  return elapsed > 0 ? view.formatDuration(elapsed) : "–";
};

export const fbkMetaTime = (attempt: FallbackAttempt, ms: number, view: FallbackChainView) => {
  if (attempt.status === "waiting" || attempt.status === "skipped") return "–";
  return attempt.duration || attempt.status === "trying" || attempt.startedAt
    ? view.formatDuration(ms)
    : "–";
};

export const fbkListHeight = (count: number) =>
  count <= 0 ? 0 : count * (fbkRowHeight + fbkRowGap) - fbkRowGap;

const fbkModelCenter = (index: number) => index * (fbkRowHeight + fbkRowGap) + fbkRowHeight / 2;

export const fbkWidePath = (index: number, count: number, out: boolean) => {
  const center = fbkListHeight(count) / 2;
  const cy = fbkModelCenter(index);
  return out
    ? `M0 ${cy} C26.4 ${cy} 21.6 ${center} 48 ${center}`
    : `M0 ${center} C26.4 ${center} 21.6 ${cy} 48 ${cy}`;
};

export const fbkTreeHeight = (count: number) => fbkListHeight(count) + 12;

export const fbkTreePath = (index: number) => {
  const cy = fbkModelCenter(index) + 12;
  return `M20 0 V${Math.max(0, cy - 10)} Q20 ${cy} 30 ${cy} H42`;
};

export const fbkOutStatus = (status: FallbackAttemptStatus) =>
  status === "answered" ? "answered" : "idle";

export const fbkStatusBadge = (
  status: FallbackAttemptStatus,
  labels: FallbackChainLabels = DEFAULT_FALLBACK_CHAIN_LABELS,
) => {
  if (status === "failed") return labels.badgeFailed;
  if (status === "answered") return labels.badgeAnswered;
  if (status === "trying") return labels.badgeTrying;
  if (status === "skipped") return labels.badgeSkipped;
  return labels.badgeWaiting;
};

export function fbkResolveResponseMeta(
  answered: FallbackAttempt | undefined,
  failedAll: boolean,
  view: FallbackChainView,
): { status: "pending" | "answered" | "failed"; sub: string } {
  if (answered) return { status: "answered", sub: answered.note ?? view.labels.responseReady };
  if (failedAll) return { status: "failed", sub: view.labels.responseFailedSub };
  return { status: "pending", sub: view.labels.responseWaitingSub };
}
