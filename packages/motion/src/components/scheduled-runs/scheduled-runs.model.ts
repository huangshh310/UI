import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  ScheduledDay,
  ScheduledPart,
  ScheduledRunsLabels,
  ScheduledSlot,
  ScheduledTask,
} from "./scheduled-runs.types.js";

export const DEFAULT_SCHEDULED_RUNS_LABELS: ScheduledRunsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待排程任务",
  title: "本周排期",
  modeGroup: "排期模式",
  auto: "自动",
  manual: "手动",
  agentFallback: "代理",
  agentFilter: "按代理筛选",
  taskCount: (count) => `${count} 项任务`,
  pendingQueue: "待排队列",
  allScheduled: "全部任务已排期",
  placeHere: (free) => `排入此时段（余 ${free}%）`,
  moveHere: "移到此时段",
  unschedule: "移出排期",
  usageDetail: (usage) => `占用 ${usage}% 配额`,
};

export function normalizeDays(raw: readonly (string | ScheduledDay)[]): ScheduledDay[] {
  return raw.map((item) => (typeof item === "string" ? { name: item } : item));
}

/** 任务 at 字段对应的固定片段 */
export function extractPinned(tasks: readonly ScheduledTask[]): ScheduledPart[] {
  const parts: ScheduledPart[] = [];
  for (const t of tasks) {
    if (!t.at) continue;
    parts.push({
      key: `${t.id}#0`,
      taskId: t.id,
      title: t.title,
      usage: t.usage,
      agent: t.agent,
      detail: t.detail,
      stats: t.stats,
      day: t.at.day,
      session: t.at.session,
      partIndex: 0,
      partCount: 1,
      pinned: true,
    });
  }
  return parts;
}

export function isPastSlot(day: number, session: number, now: ScheduledSlot): boolean {
  return day < now.day || (day === now.day && session < now.session);
}

export function buildSlotKey(day: number, session: number): string {
  return `${day}:${session}`;
}

export function computeSlotUsage(parts: readonly ScheduledPart[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const part of parts) {
    const k = buildSlotKey(part.day, part.session);
    map.set(k, (map.get(k) ?? 0) + part.usage);
  }
  return map;
}

function isBeforeFloor(d: number, s: number, floor?: ScheduledSlot): boolean {
  if (!floor) return false;
  return d < floor.day || (d === floor.day && s < floor.session);
}

function listCandidateSlots(
  dayCount: number,
  sessionCount: number,
  now: ScheduledSlot,
  startFrom?: ScheduledSlot,
) {
  const slots: ScheduledSlot[] = [];
  for (let d = 0; d < dayCount; d += 1) {
    for (let s = 0; s < sessionCount; s += 1) {
      if (!isPastSlot(d, s, now) && !isBeforeFloor(d, s, startFrom))
        slots.push({ day: d, session: s });
    }
  }
  return slots;
}

export function placeTaskIntoGrid(params: {
  task: ScheduledTask;
  existing: readonly ScheduledPart[];
  dayCount: number;
  sessionCount: number;
  now: ScheduledSlot;
  limit: number;
  minPiece: number;
  startFrom?: ScheduledSlot;
}): ScheduledPart[] | null {
  const { task, existing, dayCount, sessionCount, now, limit, minPiece, startFrom } = params;
  const usageMap = computeSlotUsage(existing);
  const slices: { day: number; session: number; usage: number }[] = [];
  let remaining = Math.max(1, task.usage);

  for (const slot of listCandidateSlots(dayCount, sessionCount, now, startFrom)) {
    if (remaining <= 0) break;
    const key = buildSlotKey(slot.day, slot.session);
    const used = usageMap.get(key) ?? 0;
    const free = limit - used;
    if (free < Math.min(remaining, minPiece)) continue;
    const take = Math.min(remaining, free);
    slices.push({ day: slot.day, session: slot.session, usage: take });
    usageMap.set(key, used + take);
    remaining -= take;
  }

  if (remaining > 0 || slices.length === 0) return null;
  return slices.map((sl, idx) => ({
    key: `${task.id}#${idx}`,
    taskId: task.id,
    title: task.title,
    usage: sl.usage,
    agent: task.agent,
    detail: task.detail,
    stats: task.stats,
    day: sl.day,
    session: sl.session,
    partIndex: idx,
    partCount: slices.length,
    pinned: false,
  }));
}

export function buildAutoSchedule(params: {
  tasks: readonly ScheduledTask[];
  dayCount: number;
  sessionCount: number;
  now: ScheduledSlot;
  limit: number;
  minPiece: number;
}): { parts: ScheduledPart[]; unscheduled: ScheduledTask[] } {
  const parts = extractPinned(params.tasks);
  const pending = params.tasks.filter((t) => !t.at);

  const unscheduled: ScheduledTask[] = [];
  for (const task of pending) {
    const placed = placeTaskIntoGrid({
      task,
      existing: parts,
      dayCount: params.dayCount,
      sessionCount: params.sessionCount,
      now: params.now,
      limit: params.limit,
      minPiece: params.minPiece,
    });
    if (placed) parts.push(...placed);
    else unscheduled.push(task);
  }
  return { parts, unscheduled };
}
