import type { ProjectOption, ProjectStatusTone, ProjectTask } from "./project-card.types.js";

export const DEFAULT_PROJECT_STATUSES: ProjectOption[] = [
  { id: "todo", label: "待开始", tone: "gray" },
  { id: "in-progress", label: "进行中", tone: "amber" },
  { id: "in-review", label: "评审中", tone: "violet" },
  { id: "done", label: "已完成", tone: "green" },
];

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
): string {
  if (filterMember) {
    const owned = tasks.filter((t) => t.assignee === filterMember);
    const done = owned.filter((t) => t.done).length;
    return `${filterMember} · 已完成 ${done}/${owned.length}`;
  }
  const left = tasks.filter((t) => !t.done).length;
  return left === 0 ? "全部完成" : `剩余 ${left} 项`;
}
