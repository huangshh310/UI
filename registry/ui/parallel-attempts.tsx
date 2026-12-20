// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ParallelAttempts：同一任务多路并行尝试的评分优胜面板。尝试数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染进度流光、费用汇总、最优标记、采用切换（受控 / 非受控）与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const parallelAttemptsStyles = `
[data-slot="parallel-attempts"] {
  --pa-panel: var(--ui-card, #ffffff); --pa-card: var(--ui-card, #ffffff); --pa-tray: transparent;
  --pa-strong: var(--ui-foreground, #000000); --pa-ink: rgba(0,0,0,0.88); --pa-text: rgba(0,0,0,0.61);
  --pa-muted: rgba(0,0,0,0.45); --pa-faint: rgba(0,0,0,0.27); --pa-line: rgba(0,0,0,0.06);
  --pa-fill: rgba(0,0,0,0.06); --pa-track: rgba(0,0,0,0.035); --pa-accent: rgba(0,96,226,0.78);
  --pa-focus: rgba(0,96,226,0.7); --pa-running-bg: rgba(0,96,226,0.12); --pa-running-edge: rgba(0,96,226,0.34);
  --pa-running-ink: #0070d6; --pa-done-bg: rgba(95,200,138,0.14); --pa-done-edge: rgba(95,200,138,0.32);
  --pa-done-ink: #007d2e; --pa-failed-bg: rgba(245,43,0,0.12); --pa-failed-edge: rgba(240,68,56,0.36);
  --pa-failed-ink: #c4320a; --pa-best-bg: rgba(95,200,138,0.24); --pa-best-edge: rgba(95,200,138,0.48);
  --pa-shine: rgba(255,255,255,0.85); --pa-wash: rgba(95,200,138,0.05);
  --pa-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --pa-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  position: relative; width: 100%; min-width: 0; container: matt-pa / inline-size;
  font-size: 13px; line-height: 20px; color: var(--pa-text); text-align: left; font-variant-numeric: tabular-nums;
}
[data-slot="parallel-attempts"][data-surface="classic"] {
  --pa-tray: #f0f0f0; --pa-ink: #171717; --pa-text: #6b6b6b; --pa-muted: #71717a; --pa-faint: #c2c2c2;
  --pa-line: #ececec; --pa-fill: rgba(0,0,0,0.05); --pa-track: #f2f2f2; --pa-accent: #0190fe;
  --pa-running-bg: #e3f3ff; --pa-running-edge: #a9d9ff; --pa-running-ink: #0190fe;
  --pa-done-bg: #ddf2e6; --pa-done-edge: #9fd9b7; --pa-done-ink: #1e8a4f;
  --pa-failed-bg: #fde3df; --pa-failed-edge: #ff8a7a; --pa-failed-ink: #c4320a;
  --pa-best-bg: #c5ead4; --pa-best-edge: #5fc88a; --pa-shine: rgba(255,255,255,0.9); --pa-wash: #f3fbf6;
  --pa-shadow: 0 0 0 1px #ececec, 0 1px 2px rgba(0,0,0,0.04); --pa-ease: cubic-bezier(0.22, 1, 0.36, 1);
  padding: 4px; border-radius: 20px; background: var(--pa-tray); font-size: 14px; letter-spacing: -0.006em;
}
.dark [data-slot="parallel-attempts"], [data-theme="dark"] [data-slot="parallel-attempts"] {
  --pa-panel: #1c1c1f; --pa-card: #232326; --pa-strong: #ffffff; --pa-ink: rgba(255,255,255,0.9);
  --pa-text: rgba(255,255,255,0.62); --pa-muted: rgba(255,255,255,0.48); --pa-faint: rgba(255,255,255,0.28);
  --pa-line: rgba(255,255,255,0.08); --pa-fill: rgba(255,255,255,0.08); --pa-track: rgba(255,255,255,0.06);
  --pa-accent: #4fb0fe; --pa-focus: rgba(77,141,255,0.8);
  --pa-running-bg: rgba(79,176,254,0.24); --pa-running-edge: rgba(79,176,254,0.5); --pa-running-ink: #8bcbfe;
  --pa-done-bg: rgba(125,207,159,0.2); --pa-done-edge: rgba(125,207,159,0.42); --pa-done-ink: #5fc88a;
  --pa-failed-bg: rgba(255,107,95,0.22); --pa-failed-edge: rgba(255,107,95,0.48); --pa-failed-ink: #ff8a7a;
  --pa-best-bg: rgba(125,207,159,0.32); --pa-best-edge: rgba(125,207,159,0.6);
  --pa-shine: rgba(255,255,255,0.3); --pa-wash: rgba(125,207,159,0.07);
  --pa-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px 0 rgba(0,0,0,0.4);
}
.dark [data-slot="parallel-attempts"][data-surface="classic"],
[data-theme="dark"] [data-slot="parallel-attempts"][data-surface="classic"] {
  --pa-tray: #1a1a1c; --pa-panel: #232326; --pa-card: #2a2a2e; --pa-strong: #f5f5f5; --pa-ink: #f0f0f0;
  --pa-text: #a1a1a1; --pa-muted: #8a8a8a; --pa-faint: #5c5c5c; --pa-line: #2e2e31;
  --pa-fill: rgba(255,255,255,0.06); --pa-track: #2b2b2f;
  --pa-running-bg: #1d364d; --pa-running-edge: #0190fe; --pa-done-bg: #153222; --pa-done-edge: #1e8a4f;
  --pa-failed-bg: #3d1e16; --pa-failed-edge: #c4320a; --pa-best-bg: #1d4a31; --pa-best-edge: #3f9a68;
  --pa-wash: #173022; --pa-shadow: 0 0 0 1px #2e2e31, 0 1px 2px rgba(0,0,0,0.4);
}
[data-slot="parallel-attempts-bar"] { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; min-width: 0; margin-bottom: 16px; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-bar"] { margin-bottom: 0; padding: 8px 12px 12px; }
[data-slot="parallel-attempts-mark"] { display: grid; flex: none; place-items: center; width: 16px; color: var(--pa-accent); }
[data-slot="parallel-attempts-title"] { flex: 0 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 500; color: var(--pa-strong); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-title"] { font-weight: 600; }
[data-slot="parallel-attempts-task"] { min-width: 0; overflow: hidden; color: var(--pa-muted); white-space: nowrap; text-overflow: ellipsis; }
[data-slot="parallel-attempts-sum"] { display: flex; align-items: center; gap: 14px; margin-left: auto; font-size: 12px; line-height: 16px; color: var(--pa-muted); white-space: nowrap; }
[data-slot="parallel-attempts-sum"] b { font-weight: 500; color: var(--pa-ink); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-sum"] { font-size: 13px; line-height: 18px; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-sum"] b { font-weight: 600; }
[data-slot="parallel-attempts-panel"] { display: grid; gap: 8px; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-panel"] { gap: 4px; }
[data-slot="parallel-attempts-row"] {
  position: relative; display: grid; grid-template-columns: 28px minmax(0,1fr) minmax(120px,36%) minmax(96px,auto);
  align-items: center; column-gap: 14px; padding: 12px 16px 12px 12px; border-radius: 10px;
  background: var(--pa-panel); box-shadow: var(--pa-shadow);
  transition: opacity 320ms ease, background-color 500ms ease, box-shadow 300ms ease;
}
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-row"] {
  grid-template-columns: 32px minmax(0,1fr) minmax(120px,36%) minmax(100px,auto); padding: 14px 18px 14px 14px; border-radius: 16px;
}
[data-slot="parallel-attempts-row"][data-picked="true"] { background: linear-gradient(var(--pa-wash), var(--pa-wash)), var(--pa-panel); box-shadow: var(--pa-shadow), 0 0 0 0.5px var(--pa-done-edge); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-row"][data-picked="true"] { background: var(--pa-wash); box-shadow: 0 0 0 1px var(--pa-done-edge), 0 1px 2px rgba(0,0,0,0.04); }
[data-slot="parallel-attempts-row"][data-quiet="true"] { opacity: 0.5; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-row"][data-quiet="true"] { opacity: 0.55; }
[data-slot="parallel-attempts-row"][data-quiet="true"]:hover,
[data-slot="parallel-attempts-row"][data-quiet="true"]:focus-within { opacity: 1; }
[data-slot="parallel-attempts-row"][data-status="running"] { --k-bg: var(--pa-running-bg); --k-edge: var(--pa-running-edge); --k-ink: var(--pa-running-ink); }
[data-slot="parallel-attempts-row"][data-status="done"] { --k-bg: var(--pa-done-bg); --k-edge: var(--pa-done-edge); --k-ink: var(--pa-done-ink); }
[data-slot="parallel-attempts-row"][data-status="failed"] { --k-bg: var(--pa-failed-bg); --k-edge: var(--pa-failed-edge); --k-ink: var(--pa-failed-ink); }
[data-slot="parallel-attempts-row"][data-best="true"] { --k-bg: var(--pa-best-bg); --k-edge: var(--pa-best-edge); }
[data-slot="parallel-attempts-icon"] { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 7px; background: var(--pa-card); box-shadow: var(--pa-shadow); font-size: 12px; font-weight: 500; color: var(--pa-text); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-icon"] { width: 32px; height: 32px; border-radius: 9px; font-size: 13px; font-weight: 600; }
[data-slot="parallel-attempts-who"] { display: grid; min-width: 0; }
[data-slot="parallel-attempts-name"] { display: flex; align-items: baseline; gap: 6px; min-width: 0; font-weight: 500; line-height: 20px; color: var(--pa-ink); white-space: nowrap; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-name"] { font-weight: 600; }
[data-slot="parallel-attempts-approach"] { flex: 0 100 auto; min-width: 0; overflow: hidden; font-weight: 400; color: var(--pa-muted); text-overflow: ellipsis; }
[data-slot="parallel-attempts-approach"]::before { content: "·"; margin-right: 6px; color: var(--pa-faint); }
[data-slot="parallel-attempts-line"] { overflow: hidden; font-size: 12px; line-height: 18px; color: var(--pa-text); white-space: nowrap; text-overflow: ellipsis; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-line"] { font-size: 13px; line-height: 19px; }
[data-slot="parallel-attempts-row"][data-status="running"] [data-slot="parallel-attempts-line"] { color: var(--k-ink); }
[data-slot="parallel-attempts-row"][data-status="failed"] [data-slot="parallel-attempts-line"] { color: var(--pa-failed-ink); }
[data-slot="parallel-attempts-lane"] { position: relative; height: 8px; margin-left: 6px; border-radius: 4px; background: var(--pa-track); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-lane"] { height: 10px; border-radius: 5px; }
[data-slot="parallel-attempts-fill"] {
  position: absolute; inset: 0 auto 0 0; width: calc(var(--pa-p, 0) * 100%); border-radius: inherit;
  background: var(--k-bg); box-shadow: inset 0 0 0 0.5px var(--k-edge); overflow: hidden;
  transition: width 600ms var(--pa-ease), background-color 400ms ease, box-shadow 400ms ease;
}
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-fill"] { box-shadow: inset 0 0 0 1px var(--k-edge); }
[data-slot="parallel-attempts-end"] { display: grid; justify-items: end; min-width: 0; text-align: right; }
[data-slot="parallel-attempts-score"] { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; line-height: 20px; color: var(--pa-ink); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-score"] { font-size: 14px; font-weight: 600; }
[data-slot="parallel-attempts-best"] { height: 18px; padding: 0 6px; border-radius: 4px; background: var(--pa-done-bg); font-size: 11px; font-weight: 500; line-height: 18px; color: var(--pa-done-ink); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-best"] { height: 20px; padding: 0 8px; border-radius: 999px; font-size: 12px; line-height: 20px; }
[data-slot="parallel-attempts-meta-slot"] { position: relative; display: grid; justify-items: end; height: 18px; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-meta-slot"] { height: 19px; }
[data-slot="parallel-attempts-meta"] { font-size: 12px; line-height: 18px; color: var(--pa-muted); white-space: nowrap; transition: opacity 160ms ease; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-meta"] { font-size: 13px; line-height: 19px; }
[data-slot="parallel-attempts-use"] {
  position: absolute; top: -3px; right: -6px; display: inline-flex; align-items: center; gap: 4px;
  height: 24px; padding: 0 6px; border: 0; border-radius: 6px; background: transparent;
  font-size: 12px; font-weight: 500; color: var(--pa-text); white-space: nowrap; cursor: pointer; opacity: 0;
  transition: opacity 160ms ease, background-color 160ms ease, color 160ms ease;
}
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-use"] { top: -4px; right: -8px; height: 26px; padding: 0 9px; border-radius: 999px; font-size: 13px; }
[data-slot="parallel-attempts-use"]:focus-visible { outline: 2px solid var(--pa-focus); outline-offset: 2px; }
[data-slot="parallel-attempts-row"]:hover [data-slot="parallel-attempts-meta"][data-hide="true"],
[data-slot="parallel-attempts-row"]:focus-within [data-slot="parallel-attempts-meta"][data-hide="true"],
[data-slot="parallel-attempts-row"][data-picked="true"] [data-slot="parallel-attempts-meta"][data-hide="true"] { opacity: 0; }
[data-slot="parallel-attempts-row"]:hover [data-slot="parallel-attempts-use"],
[data-slot="parallel-attempts-use"]:focus-visible,
[data-slot="parallel-attempts-use"][data-on="true"] { opacity: 1; }
[data-slot="parallel-attempts-use"]:hover { background: var(--pa-fill); color: var(--pa-ink); }
[data-slot="parallel-attempts-use"][data-on="true"] { color: var(--pa-done-ink); cursor: default; }
[data-slot="parallel-attempts-use"][data-on="true"]:hover { background: transparent; }
@container matt-pa (max-width: 560px) {
  [data-slot="parallel-attempts-sum"] { flex-basis: 100%; justify-content: space-between; margin-left: 0; }
  [data-slot="parallel-attempts-row"] { grid-template-columns: 28px minmax(0,1fr) minmax(84px,auto); grid-template-areas: "icon who end" "lane lane lane"; row-gap: 12px; column-gap: 12px; padding: 12px 14px 14px 12px; }
  [data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-row"] { grid-template-columns: 32px minmax(0,1fr) minmax(88px,auto); padding: 14px 16px 16px 14px; }
  [data-slot="parallel-attempts-icon"] { grid-area: icon; }
  [data-slot="parallel-attempts-who"] { grid-area: who; }
  [data-slot="parallel-attempts-end"] { grid-area: end; }
  [data-slot="parallel-attempts-lane"] { grid-area: lane; margin-left: 0; }
  [data-slot="parallel-attempts-approach"] { display: none; }
  [data-slot="parallel-attempts-line"] { display: -webkit-box; min-height: 36px; white-space: normal; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
}
@media (hover: none) {
  [data-slot="parallel-attempts-use"] { opacity: 1; }
  [data-slot="parallel-attempts-meta"][data-hide="true"] { opacity: 0; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-pa-in { from { opacity: 0; transform: translateY(4px); } }
  @keyframes matt-pa-fade { from { opacity: 0; } }
  @keyframes matt-pa-pop { 0% { opacity: 0; transform: scale(0.8); } 60% { opacity: 1; transform: scale(1.06); } 100% { transform: scale(1); } }
  @keyframes matt-pa-sweep { from { transform: translateX(-60px); } to { transform: translateX(900px); } }
  @keyframes matt-pa-glow { from { opacity: 0.45; } to { opacity: 1; } }
  [data-slot="parallel-attempts-row"] { animation: matt-pa-in 420ms var(--pa-ease) calc(min(var(--pa-i, 0), 12) * 70ms) backwards; }
  [data-slot="parallel-attempts-line"], [data-slot="parallel-attempts-score"] { animation: matt-pa-fade 320ms ease both; }
  [data-slot="parallel-attempts-best"] { animation: matt-pa-pop 420ms var(--pa-ease) both; }
  [data-slot="parallel-attempts-row"][data-status="running"] [data-slot="parallel-attempts-fill"]::before {
    content: ""; position: absolute; inset: 0 auto 0 0; width: 60px;
    background: linear-gradient(90deg, transparent, var(--pa-shine), transparent); opacity: 0.8; animation: matt-pa-sweep 1500ms linear infinite;
  }
  [data-slot="parallel-attempts-row"][data-status="running"] [data-slot="parallel-attempts-fill"]::after {
    content: ""; position: absolute; top: 0; right: 0; bottom: 0; width: 24px;
    background: linear-gradient(90deg, transparent, var(--k-edge)); animation: matt-pa-glow 1100ms ease-in-out infinite alternate;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="parallel-attempts"] *, [data-slot="parallel-attempts"] *::before, [data-slot="parallel-attempts"] *::after { animation: none !important; transition: none !important; }
}`;
export type ParallelAttemptStatus = "running" | "done" | "failed";

export type ParallelAttemptsSurface = "clean" | "classic";

/** 单条并行尝试 */
export interface ParallelAttemptsItem {
  id: string;
  name: string;
  approach?: string;
  model?: string;
  icon?: ReactNode;
  status: ParallelAttemptStatus;
  /** 进度 0~1；省略时按状态推导 */
  progress?: number;
  /** 运行中的当前步骤 */
  step?: string;
  score?: number;
  /** 结束后的结论说明 */
  note?: string;
  /** 耗时文案 */
  took?: string;
  cost?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ParallelAttemptsLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: (count: number) => string;
  /** 汇总「N / M 已完成」中的后缀 */
  finished: string;
  /** 最优徽标 */
  best: string;
  /** 失败状态 */
  failed: string;
  /** 运行中且未提供 step 时的占位 */
  running: string;
  /** 已采用按钮文字 */
  picked: string;
  /** 采用按钮文字 */
  pick: string;
  /** 已采用按钮的无障碍名称 */
  pickedAria: (name: string, score?: number) => string;
  /** 采用按钮的无障碍名称 */
  pickAria: (name: string, score?: number) => string;
}

export interface ParallelAttemptsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 头部的任务摘要 */
  task?: string;
  /** 面板标题；省略时使用 labels.title(条数) */
  title?: ReactNode;
  /** 受控的采用方案 id */
  picked?: string | null;
  /** 非受控的初始采用方案 id；省略时自动采用最高分已完成方案 */
  defaultPicked?: string | null;
  /** 切换采用方案时触发 */
  onPick?: (attempt: ParallelAttemptsItem) => void;
  /** 覆盖费用格式化 */
  formatCost?: (amount: number) => string;
  surface?: ParallelAttemptsSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<ParallelAttemptsLabels>;
}

export type ParallelAttemptsProps<TSource = readonly ParallelAttemptsItem[]> =
  ParallelAttemptsBaseProps & DataSourceProps<readonly ParallelAttemptsItem[], TSource>;
const scoreSuffix = (score?: number) => (typeof score === "number" ? `，得分 ${score}` : "");

export const DEFAULT_PARALLEL_ATTEMPTS_LABELS: ParallelAttemptsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无并行尝试记录",
  title: (count) => `Best of ${count}`,
  finished: "已完成",
  best: "最优",
  failed: "失败",
  running: "执行中…",
  picked: "已采用",
  pick: "使用此方案",
  pickedAria: (name, score) => `已采用 ${name}${scoreSuffix(score)}`,
  pickAria: (name, score) => `使用 ${name}${scoreSuffix(score)}`,
};

function clampProgress(attempt: ParallelAttemptsItem): number {
  if (typeof attempt.progress === "number" && Number.isFinite(attempt.progress)) {
    return Math.min(1, Math.max(0, attempt.progress));
  }
  return attempt.status === "done" ? 1 : 0;
}

function findBestAttemptId(attempts: readonly ParallelAttemptsItem[]): string | null {
  let bestId: string | null = null;
  let bestScore = -Infinity;
  for (const item of attempts) {
    if (item.status !== "done" || typeof item.score !== "number") continue;
    if (item.score > bestScore) {
      bestScore = item.score;
      bestId = item.id;
    }
  }
  return bestId;
}

function countFinishedAttempts(attempts: readonly ParallelAttemptsItem[]): number {
  let count = 0;
  for (const item of attempts) {
    if (item.status === "done" || item.status === "failed") count += 1;
  }
  return count;
}

function sumAttemptCost(attempts: readonly ParallelAttemptsItem[]): number | null {
  let total = 0;
  let hasCost = false;
  for (const item of attempts) {
    if (typeof item.cost === "number" && Number.isFinite(item.cost)) {
      total += item.cost;
      hasCost = true;
    }
  }
  return hasCost ? total : null;
}

function formatDefaultCost(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

function resolvePickedAttemptId(
  attempts: readonly ParallelAttemptsItem[],
  controlledPicked: string | null | undefined,
  internalPicked: string | null,
  bestId: string | null,
): string | null {
  const doneIds = new Set(attempts.filter((a) => a.status === "done").map((a) => a.id));
  if (controlledPicked !== undefined) {
    return controlledPicked && doneIds.has(controlledPicked) ? controlledPicked : null;
  }
  if (internalPicked && doneIds.has(internalPicked)) return internalPicked;
  return bestId;
}

function buildAttemptMeta(
  attempt: ParallelAttemptsItem,
  formatCost: (amount: number) => string,
): string {
  const parts: string[] = [];
  if (attempt.status !== "running" && attempt.took) parts.push(attempt.took);
  if (typeof attempt.cost === "number" && Number.isFinite(attempt.cost)) {
    parts.push(formatCost(attempt.cost));
  }
  return parts.join(" · ");
}
interface ParallelAttemptRowProps {
  attempt: ParallelAttemptsItem;
  index: number;
  isBest: boolean;
  isPicked: boolean;
  isQuiet: boolean;
  labels: ParallelAttemptsLabels;
  formatCost: (amount: number) => string;
  onPick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onButtonNode: (node: HTMLButtonElement | null) => void;
}

function AttemptScoreDisplay({
  attempt,
  progress,
  isBest,
  labels,
}: {
  attempt: ParallelAttemptsItem;
  progress: number;
  isBest: boolean;
  labels: ParallelAttemptsLabels;
}) {
  if (attempt.status === "running") {
    return (
      <span data-slot="parallel-attempts-score">
        <span className="font-normal opacity-65">{Math.round(progress * 100)}%</span>
      </span>
    );
  }
  if (attempt.status === "failed") {
    return (
      <span data-slot="parallel-attempts-score">
        <span style={{ color: "var(--pa-failed-ink)" }}>{labels.failed}</span>
      </span>
    );
  }
  return (
    <span data-slot="parallel-attempts-score">
      {isBest && <span data-slot="parallel-attempts-best">{labels.best}</span>}
      <span>{attempt.score ?? "—"}</span>
    </span>
  );
}

function AttemptMetaAndAction(props: {
  attempt: ParallelAttemptsItem;
  isPicked: boolean;
  metaText: string;
  labels: ParallelAttemptsLabels;
  onPick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onButtonNode: (node: HTMLButtonElement | null) => void;
}) {
  const { attempt, isPicked, metaText, labels, onPick, onKeyDown, onButtonNode } = props;
  const canPick = attempt.status === "done";
  const ariaLabel = isPicked
    ? labels.pickedAria(attempt.name, attempt.score)
    : labels.pickAria(attempt.name, attempt.score);

  return (
    <span data-slot="parallel-attempts-meta-slot">
      <span data-slot="parallel-attempts-meta" data-hide={canPick ? "true" : undefined}>
        {metaText || "\u00A0"}
      </span>
      {canPick && (
        <button
          ref={onButtonNode}
          type="button"
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 并行方案切换采用 radiogroup 内的自定义按钮单选项
          role="radio"
          aria-checked={isPicked}
          aria-label={ariaLabel}
          data-slot="parallel-attempts-use"
          data-on={isPicked ? "true" : undefined}
          onClick={onPick}
          onKeyDown={onKeyDown}
        >
          {isPicked && <Check aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.4} />}
          <span>{isPicked ? labels.picked : labels.pick}</span>
        </button>
      )}
    </span>
  );
}

function AttemptWhoInfo({
  attempt,
  runningLabel,
}: {
  attempt: ParallelAttemptsItem;
  runningLabel: string;
}) {
  const lineText =
    attempt.status === "running" ? (attempt.step ?? runningLabel) : (attempt.note ?? "");
  const nameTitle = attempt.approach ? `${attempt.name} · ${attempt.approach}` : attempt.name;
  return (
    <div data-slot="parallel-attempts-who">
      <span data-slot="parallel-attempts-name" title={nameTitle}>
        <span className="min-w-0 truncate" dir="auto">
          {attempt.name}
        </span>
        {attempt.model && (
          <span className="min-w-0 truncate font-normal opacity-65" dir="auto">
            {attempt.model}
          </span>
        )}
        {attempt.approach && (
          <span data-slot="parallel-attempts-approach" dir="auto">
            {attempt.approach}
          </span>
        )}
      </span>
      <span
        key={`${attempt.status}-${lineText}`}
        data-slot="parallel-attempts-line"
        dir="auto"
        title={lineText}
      >
        {lineText || "\u00A0"}
      </span>
    </div>
  );
}

function ParallelAttemptRow(props: ParallelAttemptRowProps) {
  const { attempt, index, isBest, isPicked, isQuiet, labels, formatCost } = props;
  const progress = clampProgress(attempt);
  const metaText = buildAttemptMeta(attempt, formatCost);
  const fallbackInitial = attempt.name.trim().charAt(0).toUpperCase() || "A";
  const rowStyle = { "--pa-i": index, "--pa-p": progress } as CSSProperties;

  return (
    <div
      data-slot="parallel-attempts-row"
      data-status={attempt.status}
      data-best={isBest ? "true" : undefined}
      data-picked={isPicked ? "true" : undefined}
      data-quiet={isQuiet ? "true" : undefined}
      style={rowStyle}
    >
      <span data-slot="parallel-attempts-icon" aria-hidden="true">
        {attempt.icon ?? fallbackInitial}
      </span>
      <AttemptWhoInfo attempt={attempt} runningLabel={labels.running} />
      <div data-slot="parallel-attempts-lane" aria-hidden="true">
        <span data-slot="parallel-attempts-fill" />
      </div>
      <div data-slot="parallel-attempts-end">
        <AttemptScoreDisplay
          attempt={attempt}
          progress={progress}
          isBest={isBest}
          labels={labels}
        />
        <AttemptMetaAndAction
          attempt={attempt}
          isPicked={isPicked}
          metaText={metaText}
          labels={labels}
          onPick={props.onPick}
          onKeyDown={props.onKeyDown}
          onButtonNode={props.onButtonNode}
        />
      </div>
    </div>
  );
}
function ParallelAttemptsMark() {
  return (
    <span data-slot="parallel-attempts-mark" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1.5" y="2.5" width="9" height="2.4" rx="1.2" fill="currentColor" />
        <rect x="1.5" y="6.8" width="12" height="2.4" rx="1.2" fill="currentColor" opacity="0.55" />
        <rect x="1.5" y="11.1" width="6" height="2.4" rx="1.2" fill="currentColor" opacity="0.3" />
      </svg>
    </span>
  );
}

function stepAttemptFocus(
  event: KeyboardEvent<HTMLButtonElement>,
  currentId: string,
  doneAttempts: readonly ParallelAttemptsItem[],
  btnRefs: React.RefObject<Record<string, HTMLButtonElement | null>>,
  onPick: (attempt: ParallelAttemptsItem) => void,
) {
  const delta =
    event.key === "ArrowDown" || event.key === "ArrowRight"
      ? 1
      : event.key === "ArrowUp" || event.key === "ArrowLeft"
        ? -1
        : 0;
  if (delta === 0 || doneAttempts.length === 0) return;
  event.preventDefault();
  const idx = doneAttempts.findIndex((item) => item.id === currentId);
  const next = doneAttempts[(idx + delta + doneAttempts.length) % doneAttempts.length];
  if (!next) return;
  onPick(next);
  btnRefs.current[next.id]?.focus();
}

function extractRootProps<TSource>(props: ParallelAttemptsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    labels: _labels,
    task: _t,
    title: _ti,
    picked: _p,
    defaultPicked: _dp,
    onPick: _op,
    formatCost: _fc,
    surface: _s,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function ParallelAttemptsHeader(props: {
  headingId: string;
  title: ReactNode;
  task?: string;
  attempts: readonly ParallelAttemptsItem[] | undefined;
  finishedLabel: string;
  formatCost: (amount: number) => string;
}) {
  const { headingId, title, task, attempts, finishedLabel, formatCost } = props;
  const totalCost = attempts ? sumAttemptCost(attempts) : null;
  return (
    <header data-slot="parallel-attempts-bar">
      <ParallelAttemptsMark />
      <span id={headingId} data-slot="parallel-attempts-title" dir="auto">
        {title}
      </span>
      {task && (
        <span data-slot="parallel-attempts-task" dir="auto" title={task}>
          {task}
        </span>
      )}
      {attempts && (
        <span data-slot="parallel-attempts-sum">
          <span>
            <b>{countFinishedAttempts(attempts)}</b> / {attempts.length} {finishedLabel}
          </span>
          {totalCost !== null && (
            <span>
              <b>{formatCost(totalCost)}</b>
            </span>
          )}
        </span>
      )}
    </header>
  );
}

function ParallelAttemptsBody(props: {
  headingId: string;
  attempts: readonly ParallelAttemptsItem[];
  bestId: string | null;
  activePickedId: string | null;
  labels: ParallelAttemptsLabels;
  formatCost: (amount: number) => string;
  onPick: (attempt: ParallelAttemptsItem) => void;
}) {
  const { headingId, attempts, bestId, activePickedId, labels, formatCost, onPick } = props;
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const doneAttempts = attempts.filter((item) => item.status === "done");
  return (
    <div data-slot="parallel-attempts-panel" role="radiogroup" aria-labelledby={headingId}>
      {attempts.map((attempt, index) => (
        <ParallelAttemptRow
          key={attempt.id}
          attempt={attempt}
          index={index}
          isBest={bestId === attempt.id}
          isPicked={activePickedId === attempt.id}
          isQuiet={activePickedId !== null && activePickedId !== attempt.id}
          labels={labels}
          formatCost={formatCost}
          onPick={() => onPick(attempt)}
          onKeyDown={(e) => stepAttemptFocus(e, attempt.id, doneAttempts, btnRefs, onPick)}
          onButtonNode={(node) => {
            btnRefs.current[attempt.id] = node;
          }}
        />
      ))}
    </div>
  );
}

const EMPTY: readonly ParallelAttemptsItem[] = [];

function usePickedAttempt<TSource>(
  props: ParallelAttemptsProps<TSource>,
  attempts: readonly ParallelAttemptsItem[],
) {
  const { picked, defaultPicked = null, onPick } = props;
  const [internalPicked, setInternalPicked] = useState<string | null>(defaultPicked);
  const bestId = useMemo(() => findBestAttemptId(attempts), [attempts]);
  const activePickedId = resolvePickedAttemptId(attempts, picked, internalPicked, bestId);
  const handlePick = (attempt: ParallelAttemptsItem) => {
    if (picked === undefined) setInternalPicked(attempt.id);
    onPick?.(attempt);
  };
  return { bestId, activePickedId, handlePick };
}

interface RegionProps<TSource> {
  props: ParallelAttemptsProps<TSource>;
  attempts: readonly ParallelAttemptsItem[];
  status: DataStatus;
  headingId: string;
  labels: ParallelAttemptsLabels;
  formatCost: (amount: number) => string;
}

function ParallelAttemptsRegion<TSource>({
  props,
  attempts,
  status,
  headingId,
  labels,
  formatCost,
}: RegionProps<TSource>) {
  const { bestId, activePickedId, handlePick } = usePickedAttempt(props, attempts);
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      <ParallelAttemptsBody
        headingId={headingId}
        attempts={attempts}
        bestId={bestId}
        activePickedId={activePickedId}
        labels={labels}
        formatCost={formatCost}
        onPick={handlePick}
      />
    </DataState>
  );
}

export function ParallelAttempts<TSource = readonly ParallelAttemptsItem[]>(
  props: ParallelAttemptsProps<TSource>,
) {
  const data = useAdaptedData(props);
  const attempts = data ?? EMPTY;
  const status = resolveDataStatus(props.status, attempts.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_PARALLEL_ATTEMPTS_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatCost = props.formatCost ?? formatDefaultCost;
  const surface = props.surface ?? "clean";
  const headingId = useId();

  return (
    <div
      data-slot="parallel-attempts"
      data-surface={surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractRootProps(props)}
    >
      <style>{parallelAttemptsStyles}</style>
      <ParallelAttemptsHeader
        headingId={headingId}
        title={props.title ?? labels.title(attempts.length)}
        task={props.task}
        attempts={status === "success" ? attempts : undefined}
        finishedLabel={labels.finished}
        formatCost={formatCost}
      />
      <ParallelAttemptsRegion
        props={props}
        attempts={attempts}
        status={status}
        headingId={headingId}
        labels={labels}
        formatCost={formatCost}
      />
    </div>
  );
}
