import type { AgentPlanStatus, PlanStep, PlanStepStatus } from "./agent-plan.types.js";

export const STEP_STATUS_TEXT: Record<PlanStepStatus, string> = {
  pending: "待执行",
  running: "运行中",
  done: "已完成",
  failed: "失败",
};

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

export function summarizePlan(steps: readonly PlanStep[], status: AgentPlanStatus) {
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
    isDraft: status === "draft",
  };
}
