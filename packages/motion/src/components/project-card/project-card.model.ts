import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ReactNode } from "react";
import type {
  ProjectCardLabels,
  ProjectOption,
  ProjectStatusTone,
  ProjectTask,
} from "./project-card.types.js";

export const DEFAULT_PROJECT_STATUSES: ProjectOption[] = [
  { id: "todo", label: "待开始", tone: "gray" },
  { id: "in-progress", label: "进行中", tone: "amber" },
  { id: "in-review", label: "评审中", tone: "violet" },
  { id: "done", label: "已完成", tone: "green" },
];

export const DEFAULT_PROJECT_CARD_LABELS: ProjectCardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无项目数据",
  defaultTitle: "项目卡片",
  duePrefix: (due) => `截止 ${due}`,
  ringProgress: (done, total) => `已完成 ${done} / ${total}`,
  filterMember: (name) => `筛选 ${name}`,
  memberProgress: (name, done, total) => `${name} · 已完成 ${done}/${total}`,
  allDone: "全部完成",
  remainingTasks: (count) => `剩余 ${count} 项`,
  assigneePrefix: (name) => `负责人：${name}`,
  openAction: "打开项目",
};

export interface ProjectCardView {
  labels: ProjectCardLabels;
  formatDate: (date: Date) => string;
  reducedMotion: boolean;
}

export const TONE_COLOR_MAP: Record<ProjectStatusTone, string> = {
  red: "var(--ui-destructive)",
  amber: "var(--ui-context-tools)",
  green: "var(--ui-context-summary)",
  blue: "var(--ui-trail)",
  violet: "var(--ui-context-file)",
  gray: "var(--ui-muted-foreground)",
};

export const AVATAR_TONES = [
  "var(--ui-context-summary)",
  "var(--ui-context-file)",
  "var(--ui-trail)",
  "var(--ui-context-tools)",
  "var(--ui-context-user)",
] as const;

export function defaultFormatDueDate(date: Date): string {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

export function formatProjectDue(
  due: Date | string | number | undefined,
  formatDate: (date: Date) => string = defaultFormatDueDate,
): string | null {
  if (due === undefined) return null;
  if (due instanceof Date) return Number.isNaN(due.getTime()) ? null : formatDate(due);
  if (typeof due === "number") {
    const parsed = new Date(due);
    return Number.isNaN(parsed.getTime()) ? null : formatDate(parsed);
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(due)) {
    const parsed = new Date(due);
    if (!Number.isNaN(parsed.getTime())) return formatDate(parsed);
  }
  return due;
}

export function getMemberInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : "?";
}

export function computeRingSegments(count: number, radius = 15) {
  const safeCount = Math.max(1, count);
  const circumference = 2 * Math.PI * radius;
  const gap = safeCount > 1 ? 3 : 0;
  const segmentLen = Math.max(2, circumference / safeCount - gap);
  return Array.from({ length: safeCount }, (_, idx) => ({
    index: idx,
    dashArray: `${segmentLen} ${circumference - segmentLen}`,
    dashOffset: -(idx * (segmentLen + gap)),
  }));
}

export function computeCardHint(
  tasks: readonly ProjectTask[],
  filterMember: string | null,
  labels: ProjectCardLabels = DEFAULT_PROJECT_CARD_LABELS,
): string {
  if (filterMember) {
    const owned = tasks.filter((t) => t.assignee === filterMember);
    const done = owned.filter((t) => t.done).length;
    return labels.memberProgress(filterMember, done, owned.length);
  }
  const left = tasks.filter((t) => !t.done).length;
  return left === 0 ? labels.allDone : labels.remainingTasks(left);
}

export function resolveCardHint(
  hint: ReactNode,
  tasks: readonly ProjectTask[],
  hoveredTaskId: string | null,
  filterMember: string | null,
  view: ProjectCardView,
): ReactNode {
  const hovered = hoveredTaskId ? tasks.find((t) => t.id === hoveredTaskId) : undefined;
  if (hovered?.assignee) return view.labels.assigneePrefix(hovered.assignee);
  if (filterMember) return computeCardHint(tasks, filterMember, view.labels);
  return hint ?? computeCardHint(tasks, null, view.labels);
}
