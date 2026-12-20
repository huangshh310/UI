import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  WorkflowPhaseKind,
  WorkflowRunTimelineLabels,
} from "./workflow-run-timeline.types.js";

export const PHASE_COLOR: Record<WorkflowPhaseKind, string> = {
  trigger: "var(--ui-muted-foreground)",
  lookup: "var(--ui-trail)",
  agent: "var(--ui-trail-strong)",
  approval: "var(--ui-conflict)",
  action: "var(--ui-kept)",
  wait: "var(--ui-context-file)",
  record: "var(--ui-context-tool)",
};

export const DEFAULT_WORKFLOW_TIMELINE_LABELS: WorkflowRunTimelineLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "自动化工作流时间轴",
  summary: (activeCount, upcomingCount) => `${activeCount} 次运行 · ${upcomingCount} 项计划`,
  previousWindow: "上一时间窗",
  nextWindow: "下一时间窗",
  needsYou: "待处理",
  failed: "失败",
  trigger: "触发",
  lookup: "检索",
  agent: "智能体",
  approval: "人工审批",
  action: "执行发送",
  wait: "等待回复",
  record: "写入记录",
};

const shortDateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "numeric",
  day: "numeric",
  timeZone: "UTC",
});

export function clampPct(value: number, from: number, to: number): number {
  const span = Math.max(1, to - from);
  return Math.max(0, Math.min(100, ((value - from) / span) * 100));
}

export function defaultFormatTimelineDate(ms: number): string {
  return shortDateFormatter.format(new Date(ms));
}

export function defaultFormatTimelineClock(ms: number): string {
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function buildDayTicks(
  from: number,
  to: number,
  formatDate: (timestamp: number) => string,
): { ts: number; pct: number; label: string }[] {
  const span = Math.max(1, to - from);
  const count = 4;
  return Array.from({ length: count }, (_, idx) => {
    const ts = from + (span * idx) / count;
    return { ts, pct: (idx / count) * 100, label: formatDate(ts) };
  });
}
