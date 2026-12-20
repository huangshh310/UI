// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * FallbackChain：一个请求按顺序回退到多个模型，展示失败、超时、回答与跳过。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与全部失败后的重试回调。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Bot, Clock, MessageSquare, RotateCcw, Waypoints } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

const fbkBlockCount = 32;
const fbkRowHeight = 60;
const fbkRowGap = 10;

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

interface FallbackChainView {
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

const fbkAttemptMs = (attempt: FallbackAttempt, now: number, startedAt?: number): number => {
  if (attempt.duration !== undefined && Number.isFinite(attempt.duration)) {
    return Math.max(0, attempt.duration);
  }
  if (attempt.status === "waiting" || attempt.status === "skipped") return 0;
  const start = attempt.startedAt ?? startedAt;
  return start !== undefined && Number.isFinite(now) ? Math.max(0, now - start) : 0;
};

const fbkAttemptStatusText = (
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

const fbkTriedCount = (attempts: readonly FallbackAttempt[]) =>
  attempts.filter(
    ({ status }) => status === "trying" || status === "failed" || status === "answered",
  ).length;

type FbkSummaryState = "empty" | "waiting" | "trying" | "answered" | "failed" | "skipped";

const fbkSummaryState = (attempts: readonly FallbackAttempt[]): FbkSummaryState => {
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

const fbkTryingIndex = (attempts: readonly FallbackAttempt[]) =>
  attempts.findIndex(({ status }) => status === "trying");

const fbkNextWaitingIndex = (attempts: readonly FallbackAttempt[], trying: number) => {
  if (trying < 0) return -1;
  for (let index = trying + 1; index < attempts.length; index += 1) {
    if (attempts[index]!.status === "waiting") return index;
  }
  return -1;
};

const fbkTotals = (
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

const fbkBlocksOn = (attempt: FallbackAttempt, ms: number) => {
  if (attempt.status === "waiting" || attempt.status === "skipped") return 0;
  if (!attempt.timeout || attempt.timeout <= 0) {
    return attempt.status === "trying" ? 0 : fbkBlockCount;
  }
  return Math.round(Math.min(1, Math.max(0, ms / attempt.timeout)) * fbkBlockCount);
};

const fbkTimeRow = (attempt: FallbackAttempt, ms: number, view: FallbackChainView) => {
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

const fbkMetaTime = (attempt: FallbackAttempt, ms: number, view: FallbackChainView) => {
  if (attempt.status === "waiting" || attempt.status === "skipped") return "–";
  return attempt.duration || attempt.status === "trying" || attempt.startedAt
    ? view.formatDuration(ms)
    : "–";
};

const fbkListHeight = (count: number) =>
  count <= 0 ? 0 : count * (fbkRowHeight + fbkRowGap) - fbkRowGap;

const fbkModelCenter = (index: number) => index * (fbkRowHeight + fbkRowGap) + fbkRowHeight / 2;

const fbkWidePath = (index: number, count: number, out: boolean) => {
  const center = fbkListHeight(count) / 2;
  const cy = fbkModelCenter(index);
  return out
    ? `M0 ${cy} C26.4 ${cy} 21.6 ${center} 48 ${center}`
    : `M0 ${center} C26.4 ${center} 21.6 ${cy} 48 ${cy}`;
};

const fbkTreeHeight = (count: number) => fbkListHeight(count) + 12;

const fbkTreePath = (index: number) => {
  const cy = fbkModelCenter(index) + 12;
  return `M20 0 V${Math.max(0, cy - 10)} Q20 ${cy} 30 ${cy} H42`;
};

const fbkOutStatus = (status: FallbackAttemptStatus) =>
  status === "answered" ? "answered" : "idle";

const fbkStatusBadge = (
  status: FallbackAttemptStatus,
  labels: FallbackChainLabels = DEFAULT_FALLBACK_CHAIN_LABELS,
) => {
  if (status === "failed") return labels.badgeFailed;
  if (status === "answered") return labels.badgeAnswered;
  if (status === "trying") return labels.badgeTrying;
  if (status === "skipped") return labels.badgeSkipped;
  return labels.badgeWaiting;
};

function fbkResolveResponseMeta(
  answered: FallbackAttempt | undefined,
  failedAll: boolean,
  view: FallbackChainView,
): { status: "pending" | "answered" | "failed"; sub: string } {
  if (answered) return { status: "answered", sub: answered.note ?? view.labels.responseReady };
  if (failedAll) return { status: "failed", sub: view.labels.responseFailedSub };
  return { status: "pending", sub: view.labels.responseWaitingSub };
}
export const fbkPopClass = "fbk-pop";
/**
 * FallbackChain 的样式类名与作用域样式（含响应式容器查询与 reduced-motion 降级）。
 */
export const fbkRootClass = "fbk ui-fbk";
export const fbkBarClass = "fbk-bar";
export const fbkTitleClass = "fbk-title";
export const fbkSummaryClass = "fbk-summary";
export const fbkCardClass = "fbk-card";
export const fbkFlowClass = "fbk-flow";
export const fbkMidClass = "fbk-mid";
export const fbkModelsClass = "fbk-models";
export const fbkModelClass = "fbk-model fbk-hov";
export const fbkNodeClass = "fbk-node";
export const fbkNodeFromClass = "fbk-node fbk-node--from fbk-hov";
export const fbkNodeToClass = "fbk-node fbk-node--to fbk-hov";
export const fbkLinksInClass = "fbk-links fbk-links--wide fbk-links--in";
export const fbkLinksOutClass = "fbk-links fbk-links--wide fbk-links--out";
export const fbkLinksTreeClass = "fbk-links fbk-links--tree";
export const fbkEmptyClass = "fbk-empty";
export const fbkRetryWrapClass = "fbk-retry-wrap";
export const fbkRetryClass = "fbk-retry";
export const fbkSrClass = "fbk-sr";

export const fallbackChainStyles = `
.fbk{--fd-card:var(--ui-card,var(--card));--fd-ink:var(--ui-card-foreground,var(--card-foreground));--fd-dim:var(--ui-muted-foreground,var(--muted-foreground));--fd-accent:var(--ui-trail-strong,var(--primary));--fd-accent-fg:var(--ui-info-foreground,var(--ui-primary-foreground,var(--fd-card)));--fd-ok:var(--ui-success,var(--success));--fd-ok-fg:var(--ui-success-foreground,var(--fd-card));--fd-bad:var(--ui-destructive,var(--destructive));--fd-bad-fg:var(--ui-destructive-foreground,var(--fd-card));--fd-border:var(--ui-border,var(--border));--fd-ring:var(--ui-ring,var(--ring));--fd-surface:color-mix(in oklab,var(--fd-card) 94%,var(--ui-muted,var(--muted,var(--fd-card))));--fd-dot:color-mix(in oklab,var(--fd-ink) 4%,transparent);--fd-line:color-mix(in oklab,var(--fd-ink) 14%,transparent);container-type:inline-size;container-name:fbk;position:relative;margin:0 auto;width:100%;max-width:756px;min-width:0;box-sizing:border-box;font-family:var(--ui-font-sans,sans-serif);font-size:12px;line-height:16px;color:var(--fd-ink);user-select:none;-webkit-user-select:none}
.fbk *,.fbk *::before,.fbk *::after{box-sizing:border-box}
.fbk ol{margin:0;padding:0;list-style:none}
.fbk button{margin:0;padding:0;border:0;appearance:none;background:none;font:inherit;color:inherit}
.fbk i{font-style:normal}
.fbk-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 12px;min-height:28px;padding:0 2px}
.fbk-title{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;line-height:20px;font-weight:500;color:var(--fd-ink)}
.fbk-summary{display:inline-flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:12px;line-height:16px;color:var(--fd-dim);font-variant-numeric:tabular-nums}
.fbk-state{display:inline-flex;align-items:center;gap:5px}
.fbk-state::before{content:"";width:6px;height:6px;border-radius:var(--ui-radius-full);background:currentColor;flex:none}
.fbk-summary[data-state=answered] .fbk-state{color:var(--fd-ok)}
.fbk-summary[data-state=failed] .fbk-state{color:var(--fd-bad)}
.fbk-summary[data-state=trying] .fbk-state{color:var(--fd-dim)}
.fbk-summary[data-state=trying] .fbk-state::before{background:var(--fd-accent)}
.fbk-summary b{color:var(--fd-ink);font-weight:600}
.fbk-total{display:inline-flex;align-items:center;gap:4px;color:var(--fd-dim)}
.fbk-total svg{flex:none}
.fbk-card{position:relative;margin-top:10px;border-radius:var(--ui-radius-xl);background-color:var(--fd-surface);background-image:radial-gradient(circle at 1px 1px,var(--fd-dot) .75px,transparent .9px);background-size:16px 16px;box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-xs)}
.fbk-flow{display:grid;grid-template-columns:140px 48px minmax(0,342px) 48px 140px;grid-template-areas:"from in models out to";justify-content:center;align-items:center;padding:28px 16px}
.fbk-flow[data-empty=true]{grid-template-columns:140px minmax(0,280px) 140px;grid-template-areas:"from models to"}
.fbk-mid{grid-area:models;min-width:0}
.fbk-models{display:grid;gap:10px;min-width:0}
.fbk-empty{display:grid;place-items:center;min-height:60px;border-radius:var(--ui-radius-lg);border:1px dashed color-mix(in oklab,var(--fd-ink) 18%,transparent);background:color-mix(in oklab,var(--fd-card) 65%,transparent);color:var(--fd-dim);font-size:12px}
.fbk-node{position:relative;display:flex;align-items:center;gap:8px;width:140px;height:52px;padding:0 8px;border-radius:var(--ui-radius-lg);background:var(--fd-card);box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-xs);color:var(--fd-ink);outline:none}
.fbk-node--from{grid-area:from}.fbk-node--to{grid-area:to}
.fbk-node-icon{display:grid;place-items:center;width:26px;height:26px;flex:none;border-radius:var(--ui-radius-md);background:color-mix(in oklab,var(--fd-accent) 10%,var(--fd-card));color:var(--fd-accent)}
.fbk-node-icon svg{width:16px;height:16px}
.fbk-node-text{display:grid;min-width:0}
.fbk-node-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;line-height:17px;font-weight:500;color:var(--fd-ink)}
.fbk-node-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;line-height:15px;color:var(--fd-dim)}
.fbk-node--to .fbk-node-title{color:var(--fd-dim)}
.fbk-node--to[data-state=answered] .fbk-node-icon{background:color-mix(in oklab,var(--fd-ok) 12%,var(--fd-card));color:var(--fd-ok)}
.fbk-node--to[data-state=answered] .fbk-node-title{color:var(--fd-ink)}
.fbk-node--to:not([data-state=answered]) .fbk-node-icon{background:color-mix(in oklab,var(--fd-ink) 5%,var(--fd-card));color:var(--fd-dim)}
.fbk-hov{position:relative;outline:none}
.fbk-hov:hover,.fbk-hov:focus{z-index:2}
.fbk-hov:focus-visible{outline:2px solid var(--fd-ring);outline-offset:2px}
.fbk-model{display:grid;grid-template-columns:26px minmax(0,1fr) auto;grid-template-areas:"logo who meta" "logo blocks blocks";align-items:center;column-gap:10px;row-gap:4px;min-height:60px;padding:7px 12px 10px 10px;border-radius:var(--ui-radius-lg);background:var(--fd-card);box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-xs);transition:box-shadow var(--ui-duration-fast) var(--ui-ease-standard),background-color var(--ui-duration-fast) var(--ui-ease-standard)}
.fbk-logo{position:relative;grid-area:logo;display:grid;place-items:center;width:26px;height:26px;border-radius:var(--ui-radius-md);background:var(--fd-card);box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-xs);color:var(--fd-dim)}
.fbk-logo svg{display:block;width:16px;height:16px}
.fbk-n{position:absolute;right:-5px;bottom:-5px;display:grid;place-items:center;min-width:15px;height:15px;padding:0 3px;border:1.5px solid var(--fd-card);border-radius:var(--ui-radius-full);background:var(--fd-card);color:var(--fd-dim);box-shadow:0 0 0 .5px var(--fd-border);font-size:9px;line-height:1;font-weight:600;font-variant-numeric:tabular-nums}
.fbk-model[data-status=failed] .fbk-n{background:var(--fd-bad);color:var(--fd-bad-fg);box-shadow:none}
.fbk-model[data-status=trying] .fbk-n{background:var(--fd-accent);color:var(--fd-accent-fg);box-shadow:none}
.fbk-model[data-status=answered] .fbk-n{background:var(--fd-ok);color:var(--fd-ok-fg);box-shadow:none}
.fbk-who{grid-area:who;display:grid;min-width:0}
.fbk-top{display:flex;align-items:baseline;gap:6px;min-width:0}
.fbk-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;line-height:17px;font-weight:500;color:var(--fd-ink)}
.fbk-provider{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;line-height:15px;color:var(--fd-dim)}
.fbk-status{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;line-height:16px;color:var(--fd-dim)}
.fbk-model[data-status=failed] .fbk-status{color:var(--fd-bad)}
.fbk-model[data-status=trying] .fbk-status{color:var(--fd-accent)}
.fbk-model[data-status=answered] .fbk-status{color:var(--fd-ok)}
.fbk-model[data-status=waiting] .fbk-logo,.fbk-model[data-status=waiting] .fbk-name,.fbk-model[data-status=skipped] .fbk-logo,.fbk-model[data-status=skipped] .fbk-name{color:var(--fd-dim)}
.fbk-meta{grid-area:meta;display:grid;justify-items:end;font-size:11.5px;line-height:16px;color:var(--fd-dim);font-variant-numeric:tabular-nums;white-space:nowrap}
.fbk-meta span:first-child{color:color-mix(in oklab,var(--fd-ink) 83%,transparent)}
.fbk-blocks{grid-area:blocks;display:flex;align-items:center;gap:2px;height:5px}
.fbk-blocks i{flex:1 1 0;min-width:2px;height:5px;border-radius:var(--ui-radius-sm);background:color-mix(in oklab,var(--fd-ink) 8%,transparent)}
.fbk-blocks i[data-on]{background:color-mix(in oklab,var(--fd-bad) 38%,transparent)}
.fbk-model[data-status=trying] .fbk-blocks i[data-on]{background:var(--fd-accent)}
.fbk-model[data-status=answered] .fbk-blocks i[data-on]{background:color-mix(in oklab,var(--fd-ok) 34%,transparent)}
.fbk-model[data-status=trying]{box-shadow:0 0 0 1px color-mix(in oklab,var(--fd-accent) 32%,transparent),0 0 0 4px color-mix(in oklab,var(--fd-accent) 8%,transparent),0 0 0 .5px var(--fd-border),var(--ui-shadow-xs)}
.fbk-model[data-status=answered]{box-shadow:0 0 0 1px color-mix(in oklab,var(--fd-ok) 34%,transparent),0 0 0 4px color-mix(in oklab,var(--fd-ok) 7%,transparent),0 0 0 .5px var(--fd-border),var(--ui-shadow-xs)}
.fbk-pop{position:absolute;top:calc(100% + 6px);left:0;z-index:var(--ui-z-tooltip);display:grid;gap:10px;width:280px;max-width:calc(100cqw - 28px);padding:12px;border-radius:var(--ui-radius-xl);background:var(--fd-card);color:var(--fd-ink);box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-lg);text-align:left;white-space:normal;opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-4px);transition:opacity var(--ui-duration-fast) var(--ui-ease-standard),transform var(--ui-duration-fast) var(--ui-ease-standard),visibility var(--ui-duration-fast)}
.fbk-node--to>.fbk-pop{left:auto;right:0}
.fbk-hov:hover>.fbk-pop,.fbk-hov:focus>.fbk-pop,.fbk-hov:focus-visible>.fbk-pop{opacity:1;visibility:visible;transform:translateY(0)}
.fbk-pop-head{display:flex;align-items:center;gap:8px;min-width:0}
.fbk-pop-logo{display:grid;place-items:center;width:26px;height:26px;flex:none;overflow:hidden;border-radius:var(--ui-radius-md);background:var(--fd-card);box-shadow:0 0 0 .5px var(--fd-border);color:var(--fd-dim)}
.fbk-pop-logo svg{width:16px;height:16px}
.fbk-pop-who{display:grid;flex:1 1 auto;min-width:0}
.fbk-pop-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:16px;font-weight:600;color:var(--fd-ink)}
.fbk-pop-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;line-height:14px;color:var(--fd-dim)}
.fbk-pop-badge{flex:none;border-radius:var(--ui-radius-full);padding:2px 7px;font-size:10px;line-height:14px;font-weight:500;background:color-mix(in oklab,var(--fd-dim) 14%,transparent);color:var(--fd-dim)}
.fbk-pop-badge[data-tone=answered]{background:color-mix(in oklab,var(--fd-ok) 12%,transparent);color:var(--fd-ok)}
.fbk-pop-badge[data-tone=failed]{background:color-mix(in oklab,var(--fd-bad) 12%,transparent);color:var(--fd-bad)}
.fbk-pop-badge[data-tone=trying]{background:color-mix(in oklab,var(--fd-accent) 12%,transparent);color:var(--fd-accent)}
.fbk-pop-quote{display:block;padding:8px 10px;border-radius:var(--ui-radius-md);background:color-mix(in oklab,var(--fd-ink) 4%,var(--fd-card));color:color-mix(in oklab,var(--fd-ink) 82%,transparent);font-size:11.5px;line-height:16px;max-height:72px;overflow:hidden}
.fbk-pop-rows{display:grid;gap:5px}
.fbk-pop-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:11px;line-height:15px}
.fbk-pop-label{flex:none;color:var(--fd-dim)}
.fbk-pop-value{min-width:0;text-align:right;color:var(--fd-ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.fbk-links{display:block;overflow:visible;pointer-events:none}
.fbk-links--wide{width:48px}
.fbk-links--in{grid-area:in}.fbk-links--out{grid-area:out}
.fbk-links--tree{display:none;width:44px}
.fbk-link{fill:none;stroke:var(--fd-line);stroke-width:1.25;stroke-linecap:round;stroke-dasharray:.012 .028;transition:stroke var(--ui-duration-normal) var(--ui-ease-standard)}
.fbk-link[data-status=skipped]{opacity:.5}
.fbk-link[data-status=failed]{stroke:color-mix(in oklab,var(--fd-bad) 42%,transparent);stroke-dasharray:.03 .032;animation:fbk-dash var(--ui-duration-slow) var(--ui-ease-out) both}
.fbk-link[data-status=trying]{stroke:color-mix(in oklab,var(--fd-accent) 32%,transparent);stroke-dasharray:1;animation:fbk-draw var(--ui-duration-slow) var(--ui-ease-out) both}
.fbk-link[data-status=answered]{stroke:color-mix(in oklab,var(--fd-ok) 86%,transparent);stroke-dasharray:1;animation:fbk-draw var(--ui-duration-slow) var(--ui-ease-out) both}
.fbk-light{pointer-events:none}
.fbk-retry-wrap{display:flex;justify-content:center;padding:0 16px 16px}
.fbk-retry{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:var(--ui-radius-lg);background:var(--fd-card);color:var(--fd-ink);box-shadow:0 0 0 1px var(--fd-border),var(--ui-shadow-xs);font-size:12px;line-height:16px;font-weight:500;cursor:pointer;transition:background-color var(--ui-duration-fast) var(--ui-ease-standard)}
.fbk-retry:hover{background:color-mix(in oklab,var(--fd-ink) 5%,var(--fd-card))}
.fbk-retry:focus-visible{outline:2px solid var(--fd-ring);outline-offset:2px}
.fbk-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
@keyframes fbk-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes fbk-dash{from{stroke-dashoffset:1.2;opacity:.25}to{stroke-dashoffset:0;opacity:1}}
@keyframes fbk-shimmer{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes fbk-swap{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:translateY(0)}}
.fbk-summary[data-state=trying] .fbk-state::before{animation:fbk-shimmer calc(var(--ui-duration-slow) * 6) var(--ui-ease-in-out) infinite}
@container fbk (max-width: 679px){.fbk-provider{display:none}}
@container fbk (max-width: 519px){
.fbk-bar{min-height:0}
.fbk-flow{grid-template-columns:44px minmax(0,1fr);grid-template-areas:"from from" "tree models";justify-content:stretch;align-items:start;padding:16px 14px;column-gap:0;row-gap:0}
.fbk-flow[data-empty=true]{grid-template-columns:minmax(0,1fr);grid-template-areas:"from" "models"}
.fbk-links--wide,.fbk-node--to{display:none}
.fbk-links--tree{display:block;grid-area:tree;align-self:start}
.fbk-mid{grid-area:models;margin-top:12px;padding-right:2px}
.fbk-node--from>.fbk-pop{max-width:calc(100cqw - 28px)}
.fbk-model>.fbk-pop{max-width:calc(100cqw - 70px)}
}
@media (prefers-reduced-motion: reduce){
.fbk *,.fbk *::before,.fbk *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
}
`;
/** 单个模型在一次请求中的状态。 */
export type FallbackAttemptStatus = "waiting" | "trying" | "failed" | "answered" | "skipped";

/** 详情卡片中的一行附加信息。 */
export interface FallbackDetail {
  label: string;
  value: ReactNode;
}

/** 请求或响应端点的信息，用于节点与详情卡片。 */
export interface ChainEnd {
  name: string;
  logo?: ReactNode;
  text?: ReactNode;
  details?: readonly FallbackDetail[];
}

/** 按回退顺序排列的一个模型尝试。 */
export interface FallbackAttempt {
  id: string;
  model: string;
  provider?: string;
  providerLogo?: ReactNode;
  region?: string;
  logo?: ReactNode;
  status: FallbackAttemptStatus;
  /** 与 now 同一时钟的毫秒时间戳，用于运行中耗时。 */
  startedAt?: number;
  /** 已结束尝试的毫秒耗时。 */
  duration?: number;
  /** 该模型允许的最长毫秒耗时。 */
  timeout?: number;
  /** 本次尝试的花费。 */
  cost?: number;
  /** 失败原因，例如“限流 · 429”。 */
  reason?: string;
  /** 状态后的简短备注，例如回答的 token 数。 */
  note?: string;
  /** 详情卡片中的额外行。 */
  details?: readonly FallbackDetail[];
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换。 */
export interface FallbackChainData {
  /** 按尝试顺序排列的模型。 */
  attempts: readonly FallbackAttempt[];
  /** 请求节点上的路由名，例如 openrouter/auto。 */
  route?: string;
  request?: ChainEnd;
  response?: ChainEnd;
}

/** 组件内部生成的全部文案；含变量的文案为函数。 */
export interface FallbackChainLabels extends DataStateLabels {
  request: string;
  response: string;
  modelsListAria: string;
  timeAria: string;
  costAria: string;
  retryAll: string;
  attemptProgress: (current: number, total: number) => string;
  summaryEmpty: string;
  summaryWaiting: string;
  summaryAnswered: string;
  summaryFailed: string;
  summarySkipped: string;
  statusWaiting: string;
  statusUpNext: string;
  statusTrying: string;
  statusFailed: string;
  statusAnswered: string;
  statusAnsweredWithNote: (note: string) => string;
  statusSkipped: string;
  badgeWaiting: string;
  badgeTrying: string;
  badgeFailed: string;
  badgeAnswered: string;
  badgeSkipped: string;
  responsePending: string;
  responseDelivered: string;
  responseFailed: string;
  responseReady: string;
  responseWaitingSub: string;
  responseFailedSub: string;
  responseWaitingDesc: string;
  responseFailedDesc: string;
  responseFromModel: (model: string) => string;
  triedOfTotal: (tried: number, total: number) => string;
  fieldModel: string;
  fieldTime: string;
  fieldCost: string;
  fieldWhy: string;
  fieldTriedSoFar: string;
  fieldTotalTime: string;
  fieldTotalCost: string;
  fieldAttempts: string;
  fieldOutput: string;
  timeUpTo: (timeout: string) => string;
  timeElapsedOf: (elapsed: string, timeout: string) => string;
}

export interface FallbackChainBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 图表左上方的请求标题。 */
  title?: ReactNode;
  /** 受控时钟，用于运行中计时；省略时跟随真实时间。 */
  now?: number;
  /** 覆盖耗时格式化（毫秒 -> 字符串）。 */
  formatDuration?: (ms: number) => string;
  /** 覆盖费用数值格式化。 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案。 */
  labels?: Partial<FallbackChainLabels>;
}

export type FallbackChainProps<TSource = FallbackChainData> = FallbackChainBaseProps &
  DataSourceProps<FallbackChainData, TSource>;
interface FbkLinksProps {
  kind: "in" | "out" | "tree";
  attempts: readonly FallbackAttempt[];
  className: string;
}

function FbkRunningLight({ d, reduced }: { d: string; reduced: boolean | null }) {
  if (reduced) return null;
  return (
    <motion.path
      className="fbk-light"
      d={d}
      pathLength={1}
      fill="none"
      stroke="var(--fd-accent)"
      strokeWidth={1.6}
      strokeLinecap="round"
      style={{ strokeDasharray: "0.16 1" }}
      initial={false}
      animate={{ strokeDashoffset: [0, -1.16] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
    />
  );
}

function FallbackChainLinks({ kind, attempts, className }: FbkLinksProps) {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  if (attempts.length === 0) return null;
  const tree = kind === "tree";
  const count = attempts.length;
  const width = tree ? 44 : 48;
  const height = tree ? fbkTreeHeight(count) : fbkListHeight(count);
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      {attempts.map((attempt, index) => {
        const d = tree ? fbkTreePath(index) : fbkWidePath(index, count, kind === "out");
        const status = kind === "out" ? fbkOutStatus(attempt.status) : attempt.status;
        const running = kind !== "out" && attempt.status === "trying";
        return (
          <g key={attempt.id}>
            <path
              key={`${attempt.id}-${status}`}
              className="fbk-link"
              data-status={status}
              d={d}
              pathLength={1}
            />
            {running && <FbkRunningLight d={d} reduced={reduced} />}
          </g>
        );
      })}
    </svg>
  );
}

const subscribeMotion = () => () => {};
interface FbkEndpointProps {
  side: "from" | "to";
  route?: string;
  sub?: string;
  end?: ChainEnd;
  tooltipId: string;
  status: "pending" | "answered" | "failed";
  answeredModel?: string;
  note?: string;
  tried: number;
  total: number;
  time: string;
  cost: string;
  view: FallbackChainView;
}

const fbkEndpointRow = (row: FallbackDetail, key: string) => (
  <span className="fbk-pop-row" key={key}>
    <span className="fbk-pop-label">{row.label}</span>
    <span className="fbk-pop-value">{row.value}</span>
  </span>
);

function endpointDetails(props: FbkEndpointProps) {
  const { side, answeredModel, route, tried, total, cost, time, end, status, note, view } = props;
  const { labels } = view;
  const count = labels.triedOfTotal(tried, total);
  const details = end?.details ?? [];
  if (side === "from") {
    return { subtitle: route, rows: [...details, { label: labels.fieldTriedSoFar, value: count }] };
  }
  const rows: FallbackDetail[] = [
    { label: labels.fieldTotalTime, value: time },
    { label: labels.fieldTotalCost, value: cost },
    { label: labels.fieldAttempts, value: count },
  ];
  if (status !== "answered") {
    const subtitle = status === "failed" ? labels.responseFailedDesc : labels.responseWaitingDesc;
    return { subtitle, rows };
  }
  if (note) rows.push({ label: labels.fieldOutput, value: note });
  return { subtitle: labels.responseFromModel(answeredModel ?? ""), rows: rows.concat(details) };
}

function FbkEndpointPop(props: FbkEndpointProps) {
  const { end, side, status, tooltipId, view } = props;
  if (!end) return null;
  const { subtitle, rows } = endpointDetails(props);
  const quote = side === "from" || status === "answered" ? end.text : null;
  const { labels } = view;
  const statusBadge = {
    pending: labels.responsePending,
    answered: labels.responseDelivered,
    failed: labels.responseFailed,
  }[status];

  return (
    <span className={fbkPopClass} id={tooltipId} role="tooltip">
      <span className="fbk-pop-head">
        <span className="fbk-pop-logo">{end.logo}</span>
        <span className="fbk-pop-who">
          <span className="fbk-pop-title">{end.name}</span>
          <span className="fbk-pop-sub">{subtitle}</span>
        </span>
        {side === "to" && (
          <span className="fbk-pop-badge" data-tone={status}>
            {statusBadge}
          </span>
        )}
      </span>
      {quote && (
        <span className="fbk-pop-quote">
          <span>{quote}</span>
        </span>
      )}
      <span className="fbk-pop-rows">{rows.map((row, i) => fbkEndpointRow(row, String(i)))}</span>
    </span>
  );
}

function NodeText({ side, route, end, sub, view }: FbkEndpointProps) {
  const { labels } = view;
  const detail = side === "from" ? (route ?? end?.name) : (sub ?? labels.responseWaitingSub);
  return (
    <span className="fbk-node-text">
      <span className="fbk-node-title">{side === "from" ? labels.request : labels.response}</span>
      {detail && (
        <span className="fbk-node-sub" title={detail}>
          {detail}
        </span>
      )}
    </span>
  );
}

function FallbackChainEndpoint(props: FbkEndpointProps) {
  const { side, end, tooltipId, status } = props;
  const Icon = side === "from" ? Waypoints : MessageSquare;
  return (
    <div
      data-slot="fallback-chain-endpoint"
      data-side={side}
      className={side === "from" ? fbkNodeFromClass : fbkNodeToClass}
      data-state={side === "to" ? status : undefined}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 提供端点信息时需要键盘访问提示卡。
      tabIndex={end ? 0 : undefined}
      aria-describedby={end ? tooltipId : undefined}
    >
      <span className="fbk-node-icon">{end?.logo ?? <Icon size={16} aria-hidden />}</span>
      <NodeText {...props} />
      <FbkEndpointPop {...props} />
    </div>
  );
}
interface FbkModelRowProps {
  attempt: FallbackAttempt;
  index: number;
  isNext: boolean;
  now: number;
  startedAt?: number;
  tooltipId: string;
  view: FallbackChainView;
}

const fbkModelDetailRow = (label: string, value: ReactNode, key: string) => (
  <span className="fbk-pop-row" key={key}>
    <span className="fbk-pop-label">{label}</span>
    <span className="fbk-pop-value">{value}</span>
  </span>
);

const fbkDetailRows = (details: readonly FallbackDetail[] | undefined, rows: ReactNode[]) => {
  details?.forEach((detail, index) =>
    rows.push(fbkModelDetailRow(detail.label, detail.value, `detail-${index}`)),
  );
};

function FbkModelPop({
  attempt,
  tooltipId,
  ms,
  view,
}: {
  attempt: FallbackAttempt;
  tooltipId: string;
  ms: number;
  view: FallbackChainView;
}) {
  const { labels, formatCost } = view;
  const rows: ReactNode[] = [
    fbkModelDetailRow(labels.fieldModel, attempt.model, "model"),
    fbkModelDetailRow(labels.fieldTime, fbkTimeRow(attempt, ms, view), "time"),
  ];
  if (attempt.cost !== undefined) {
    rows.push(fbkModelDetailRow(labels.fieldCost, formatCost(attempt.cost), "cost"));
  }
  fbkDetailRows(attempt.details, rows);
  if (attempt.reason?.trim()) {
    rows.push(fbkModelDetailRow(labels.fieldWhy, attempt.reason.trim(), "reason"));
  }
  const headLogo = attempt.providerLogo ?? attempt.logo ?? <Bot size={16} aria-hidden />;
  const status = attempt.status;
  const badge = fbkStatusBadge(status, labels);
  const tone = status === "waiting" || status === "skipped" ? "waiting" : status;
  return (
    <span className={fbkPopClass} id={tooltipId} role="tooltip">
      <span className="fbk-pop-head">
        <span className="fbk-pop-logo">{headLogo}</span>
        <span className="fbk-pop-who">
          <span className="fbk-pop-title">{attempt.provider ?? attempt.model}</span>
          {attempt.region && <span className="fbk-pop-sub">{attempt.region}</span>}
        </span>
        <span className="fbk-pop-badge" data-tone={tone}>
          {badge}
        </span>
      </span>
      <span className="fbk-pop-rows">{rows}</span>
    </span>
  );
}

function FallbackChainModelRow({
  attempt,
  index,
  isNext,
  now,
  startedAt,
  tooltipId,
  view,
}: FbkModelRowProps) {
  const ms = fbkAttemptMs(attempt, now, startedAt);
  const statusText = fbkAttemptStatusText(attempt, isNext, view.labels);
  const on = fbkBlocksOn(attempt, ms);
  const costText =
    attempt.status !== "waiting" && attempt.status !== "skipped" && attempt.cost !== undefined
      ? view.formatCost(attempt.cost)
      : "";
  return (
    <li
      data-slot="fallback-chain-model"
      className={fbkModelClass}
      data-status={attempt.status}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 模型列表项通过键盘焦点展示请求诊断详情。
      tabIndex={0}
      aria-describedby={tooltipId}
    >
      <span className="fbk-logo">
        {attempt.logo ?? <Bot size={16} aria-hidden />}
        <span className="fbk-n" aria-hidden="true">
          {index + 1}
        </span>
      </span>
      <ModelLabel attempt={attempt} statusText={statusText} />
      <span className="fbk-meta">
        <span>{fbkMetaTime(attempt, ms, view)}</span>
        <span>{costText}</span>
      </span>
      <span className="fbk-blocks" aria-hidden="true">
        {Array.from({ length: fbkBlockCount }, (_, block) => (
          <i key={block} data-on={block < on ? "true" : undefined} />
        ))}
      </span>
      <FbkModelPop attempt={attempt} tooltipId={tooltipId} ms={ms} view={view} />
    </li>
  );
}

function ModelLabel({ attempt, statusText }: { attempt: FallbackAttempt; statusText: string }) {
  return (
    <span className="fbk-who">
      <span className="fbk-top">
        <span className="fbk-name" title={attempt.model}>
          {attempt.model}
        </span>
        {attempt.provider && (
          <span className="fbk-provider" title={attempt.provider}>
            {attempt.provider}
          </span>
        )}
      </span>
      <span className="fbk-status" title={statusText}>
        {statusText}
      </span>
    </span>
  );
}
interface FbkSummaryProps {
  attempts: readonly FallbackAttempt[];
  now: number;
  starts: ReadonlyMap<string, number>;
  view: FallbackChainView;
}

function fbkSummaryLabel(
  attempts: readonly FallbackAttempt[],
  state: FbkSummaryState,
  trying: number,
  view: FallbackChainView,
): ReactNode {
  const { labels } = view;
  if (state === "empty") return labels.summaryEmpty;
  if (state === "trying") return labels.attemptProgress(trying + 1, attempts.length);
  if (state === "answered") return labels.summaryAnswered;
  if (state === "failed") return labels.summaryFailed;
  if (state === "skipped") return labels.summarySkipped;
  return labels.summaryWaiting;
}

function FallbackChainSummary({ attempts, now, starts, view }: FbkSummaryProps) {
  const reduced = useReducedMotion();
  const state = fbkSummaryState(attempts);
  const trying = fbkTryingIndex(attempts);
  const { time, cost } = fbkTotals(attempts, now, starts);
  const label = fbkSummaryLabel(attempts, state, trying, view);
  return (
    <output data-slot="fallback-chain-summary" className={fbkSummaryClass} data-state={state}>
      <motion.span
        key={state}
        className="fbk-state"
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      >
        {label}
      </motion.span>
      <span className="fbk-total" aria-label={view.labels.timeAria}>
        <Clock size={12} aria-hidden />
        {view.formatDuration(time)}
      </span>
      <span className="fbk-total" aria-label={view.labels.costAria}>
        {view.formatCost(cost)}
      </span>
    </output>
  );
}
function nativeDivProps<TSource>(props: FallbackChainProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    now: _now,
    formatDuration: _formatDuration,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useFallbackClock(attempts: readonly FallbackAttempt[], now?: number) {
  const active = attempts.find((a) => a.status === "trying");
  const [tick, set] = useState(0);
  const current = now ?? tick;
  const live = active?.id;
  const [stamp, save] = useState({ id: live, time: current });
  if (stamp.id !== live || (!stamp.time && current && now === undefined)) {
    save({ id: live, time: current });
  }
  useEffect(() => {
    if (live === undefined || now !== undefined) return;
    const interval = setInterval(() => set(Date.now()), 100);
    return () => clearInterval(interval);
  }, [live, now]);
  const starts = new Map<string, number>();
  if (active) starts.set(active.id, stamp.time);
  return { now: current, starts };
}

function useFallbackView(props: FallbackChainBaseProps): FallbackChainView {
  const labels = useMemo(
    () => ({ ...DEFAULT_FALLBACK_CHAIN_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    formatDuration: props.formatDuration ?? fbkFormatDuration,
    formatCost: props.formatValue ?? fbkFormatCost,
  };
}

interface FbkModelsProps {
  attempts: readonly FallbackAttempt[];
  nextWaiting: number;
  now: number;
  starts: ReadonlyMap<string, number>;
  uid: string;
  view: FallbackChainView;
}

function FbkModels({ attempts, nextWaiting, now, starts, uid, view }: FbkModelsProps) {
  return (
    <ol
      data-slot="fallback-chain-models"
      className={fbkModelsClass}
      aria-label={view.labels.modelsListAria}
    >
      {attempts.map((attempt, index) => (
        <FallbackChainModelRow
          key={attempt.id}
          attempt={attempt}
          index={index}
          isNext={index === nextWaiting}
          now={now}
          startedAt={starts.get(attempt.id)}
          tooltipId={`${uid}-m-${index}`}
          view={view}
        />
      ))}
    </ol>
  );
}

interface FbkFlowProps extends FbkModelsProps {
  request?: ChainEnd;
  response?: ChainEnd;
  route?: string;
  responseStatus: "pending" | "answered" | "failed";
  responseSub: string;
  answered?: FallbackAttempt;
  tried: number;
  time: string;
  cost: string;
}

function FbkFlow(props: FbkFlowProps) {
  const { attempts, request, response, route, responseStatus, responseSub, answered } = props;
  const { now, starts, nextWaiting, tried, time, cost, uid, view } = props;
  return (
    <div data-slot="fallback-chain-flow" className={fbkFlowClass}>
      <FallbackChainEndpoint
        side="from"
        route={route}
        end={request}
        tooltipId={`${uid}-req`}
        status="pending"
        tried={tried}
        total={attempts.length}
        time={time}
        cost={cost}
        view={view}
      />
      <FallbackChainLinks kind="in" attempts={attempts} className={fbkLinksInClass} />
      <div className={fbkMidClass}>
        <FbkModels
          attempts={attempts}
          nextWaiting={nextWaiting}
          now={now}
          starts={starts}
          uid={uid}
          view={view}
        />
      </div>
      <FallbackChainLinks kind="out" attempts={attempts} className={fbkLinksOutClass} />
      <FallbackChainEndpoint
        side="to"
        sub={responseSub}
        end={response}
        tooltipId={`${uid}-res`}
        status={responseStatus}
        answeredModel={answered?.model}
        note={answered?.note}
        tried={tried}
        total={attempts.length}
        time={time}
        cost={cost}
        view={view}
      />
      <FallbackChainLinks kind="tree" attempts={attempts} className={fbkLinksTreeClass} />
    </div>
  );
}

function useFlow(
  data: FallbackChainData | undefined,
  now: number | undefined,
  view: FallbackChainView,
) {
  const attempts = data?.attempts ?? [];
  const clock = useFallbackClock(attempts, now);
  const uid = useId();
  const summaryState = fbkSummaryState(attempts);
  const nextWaiting = fbkNextWaitingIndex(attempts, fbkTryingIndex(attempts));
  const totals = fbkTotals(attempts, clock.now, clock.starts);
  const answered = attempts.find((attempt) => attempt.status === "answered");
  const failedAll = summaryState === "failed";
  const res = fbkResolveResponseMeta(answered, failedAll, view);
  const flowProps: FbkFlowProps = {
    attempts,
    request: data?.request,
    response: data?.response,
    route: data?.route,
    responseStatus: res.status,
    responseSub: res.sub,
    answered,
    nextWaiting,
    tried: fbkTriedCount(attempts),
    now: clock.now,
    starts: clock.starts,
    uid,
    time: view.formatDuration(totals.time),
    cost: view.formatCost(totals.cost),
    view,
  };
  return { flowProps, clock, summaryState, failedAll, attempts };
}

function FbkCardBody({
  props,
  status,
  flowProps,
  failedAll,
  view,
}: {
  props: FallbackChainBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  flowProps: FbkFlowProps;
  failedAll: boolean;
  view: FallbackChainView;
}) {
  return (
    <div data-slot="fallback-chain-card" className={fbkCardClass}>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        <FbkFlow {...flowProps} />
        {failedAll && props.onRetry && (
          <div data-slot="fallback-chain-retry" className={fbkRetryWrapClass}>
            <button type="button" className={fbkRetryClass} onClick={props.onRetry}>
              <RotateCcw size={12} aria-hidden />
              {view.labels.retryAll}
            </button>
          </div>
        )}
      </DataState>
    </div>
  );
}

export function FallbackChain<TSource = FallbackChainData>(props: FallbackChainProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.attempts.length === 0);
  const view = useFallbackView(props);
  const { clock, flowProps, summaryState, failedAll, attempts } = useFlow(data, props.now, view);
  const title = props.title ?? view.labels.request;

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="fallback-chain"
      data-status={status}
      data-state={status === "success" ? summaryState : undefined}
      className={cn(fbkRootClass, props.className)}
    >
      <style>{fallbackChainStyles}</style>
      <header data-slot="fallback-chain-header" className={fbkBarClass}>
        <span
          data-slot="fallback-chain-title"
          className={fbkTitleClass}
          title={typeof title === "string" ? title : undefined}
        >
          {title}
        </span>
        {status === "success" && (
          <FallbackChainSummary
            attempts={attempts}
            now={clock.now}
            starts={clock.starts}
            view={view}
          />
        )}
      </header>
      <FbkCardBody
        props={props}
        status={status}
        flowProps={flowProps}
        failedAll={failedAll}
        view={view}
      />
    </div>
  );
}
