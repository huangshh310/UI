import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentPlanLabels,
  AgentPlanStatus,
  PlanStep,
  PlanStepStatus,
} from "./agent-plan.types.js";

const numberFormat = new Intl.NumberFormat();

export const DEFAULT_AGENT_PLAN_LABELS: AgentPlanLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "执行计划",
  stepCount: (count) => `计划 · ${count} 个步骤`,
  keyboardHint: "按 Enter 重命名，按 Alt 加方向键移动顺序，按 Delete 删除步骤。",
  addStepPlaceholder: "添加步骤",
  addStepAriaLabel: "添加步骤",
  draftHint: "拖动排序 · 双击重命名",
  cancel: "取消",
  run: "运行计划",
  rerun: "重新运行",
  retryFromHere: "从此处重试",
  runningProgress: (current, total) => `运行中 · 第 ${current} / ${total} 步`,
  failedStep: (index) => `第 ${index} 步失败`,
  completedSummary: (total) => `已完成 · 共 ${total} 步`,
  removeStep: (title) => `删除步骤：${title}`,
  renameStep: (title) => `重命名步骤：${title}`,
  statusPending: "待执行",
  statusRunning: "运行中",
  statusDone: "已完成",
  statusFailed: "失败",
  announcedAdded: (title) => `已添加步骤「${title}」`,
  announcedRenamed: (title) => `已重命名为「${title}」`,
  announcedRemoved: (title) => `已删除步骤「${title}」`,
  announcedMoved: (title, pos, total) => `已将「${title}」移至第 ${pos} / ${total} 位`,
  announcedDone: (title) => `已完成「${title}」`,
  announcedFailed: (title) => `步骤「${title}」执行失败`,
};

export function stepStatusLabel(
  status: PlanStepStatus,
  labels: AgentPlanLabels = DEFAULT_AGENT_PLAN_LABELS,
): string {
  return {
    pending: labels.statusPending,
    running: labels.statusRunning,
    done: labels.statusDone,
    failed: labels.statusFailed,
  }[status];
}

export function formatPlanCount(value: number, formatValue?: (value: number) => string): string {
  return formatValue ? formatValue(value) : numberFormat.format(value);
}

export function moveStep(steps: readonly PlanStep[], from: number, to: number): PlanStep[] {
  if (from === to || from < 0 || to < 0 || from >= steps.length || to >= steps.length) {
    return [...steps];
  }
  const next = [...steps];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

export function renameStep(steps: readonly PlanStep[], id: string, title: string): PlanStep[] {
  const trimmed = title.trim();
  if (!trimmed) return [...steps];
  return steps.map((s) => (s.id === id ? { ...s, title: trimmed } : s));
}

export function removeStep(steps: readonly PlanStep[], id: string): PlanStep[] {
  return steps.filter((s) => s.id !== id);
}

export function appendStep(steps: readonly PlanStep[], title: string, id: string): PlanStep[] {
  const trimmed = title.trim();
  if (!trimmed) return [...steps];
  return [...steps, { id, title: trimmed, status: "pending" }];
}

export function formatElapsedMs(ms: number): string {
  const sec = Math.max(0, ms / 1000);
  if (sec < 10) return `${sec.toFixed(1)}s`;
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}m ${s}s`;
}

export function formatTotalSeconds(ms: number): string {
  const sec = Math.max(0, Math.round(ms / 1000));
  if (sec < 60) return `${sec}s`;
  return `${Math.floor(sec / 60)}m ${sec % 60}s`;
}

export function summarizePlan(steps: readonly PlanStep[], phase: AgentPlanStatus) {
  let doneCount = 0;
  let runningIndex = -1;
  let failedIndex = -1;
  steps.forEach((step, idx) => {
    const st = step.status ?? "pending";
    if (st === "done") doneCount += 1;
    if (st === "running" && runningIndex === -1) runningIndex = idx;
    if (st === "failed" && failedIndex === -1) failedIndex = idx;
  });
  const activePos = runningIndex >= 0 ? runningIndex + 1 : Math.min(steps.length, doneCount + 1);
  return {
    total: steps.length,
    doneCount,
    runningIndex,
    failedIndex,
    activePos,
    isDraft: phase === "draft",
  };
}
