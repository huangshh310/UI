/**
 * ScheduledRuns 的状态：排程模式与代理筛选（受控 / 非受控）、手动放置与移动片段、派生排布结果。
 */
import { useMemo, useState } from "react";
import {
  buildAutoSchedule,
  computeSlotUsage,
  extractPinned,
  normalizeDays,
  placeTaskIntoGrid,
} from "./scheduled-runs.model.js";
import type {
  ScheduledPart,
  ScheduledRunsBaseProps,
  ScheduledRunsMode,
  ScheduledSlot,
  ScheduledTask,
} from "./scheduled-runs.types.js";

const DEFAULT_NOW: ScheduledSlot = { day: 0, session: 0 };

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState<T>(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

function resolveAgents(raw: ScheduledRunsBaseProps, tasks: readonly ScheduledTask[]): string[] {
  if (raw.agents?.length) return raw.agents.map((a) => a.name);
  return Array.from(new Set(tasks.map((t) => t.agent).filter((a): a is string => Boolean(a))));
}

function useScheduleDerived(
  raw: ScheduledRunsBaseProps,
  tasks: readonly ScheduledTask[],
  mode: ScheduledRunsMode,
  placed: readonly ScheduledPart[],
) {
  const days = useMemo(() => normalizeDays(raw.days), [raw.days]);
  const sessions = raw.sessions;
  const now = raw.now ?? DEFAULT_NOW;
  const limit = raw.limit ?? 100;
  const minPiece = raw.minPiece ?? 15;
  const autoResult = useMemo(
    () =>
      buildAutoSchedule({
        tasks,
        dayCount: days.length,
        sessionCount: sessions.length,
        now,
        limit,
        minPiece,
      }),
    [tasks, days.length, sessions.length, now, limit, minPiece],
  );
  /** 手动模式：数据中的固定片段 + 用户放置且任务仍存在的片段 */
  const manualParts = useMemo(() => {
    const ids = new Set(tasks.map((t) => t.id));
    return [...extractPinned(tasks), ...placed.filter((p) => ids.has(p.taskId))];
  }, [tasks, placed]);
  const placedIds = useMemo(() => new Set(placed.map((p) => p.taskId)), [placed]);
  const activeParts = mode === "auto" ? autoResult.parts : manualParts;
  const pendingQueue =
    mode === "auto" ? autoResult.unscheduled : tasks.filter((t) => !t.at && !placedIds.has(t.id));
  const usageMap = useMemo(() => computeSlotUsage(activeParts), [activeParts]);
  const agentList = useMemo(() => resolveAgents(raw, tasks), [raw, tasks]);
  return {
    days,
    sessions,
    now,
    limit,
    minPiece,
    autoResult,
    manualParts,
    activeParts,
    pendingQueue,
    usageMap,
    agentList,
  };
}

function movePart(list: readonly ScheduledPart[], key: string, to: ScheduledSlot) {
  return list.map((p) => (p.key === key ? { ...p, day: to.day, session: to.session } : p));
}

type ScheduleDerived = ReturnType<typeof useScheduleDerived>;

function createScheduleActions(
  raw: ScheduledRunsBaseProps,
  d: ScheduleDerived,
  state: {
    selectedTask: ScheduledTask | null;
    selectedPart: ScheduledPart | null;
    setPlaced: React.Dispatch<React.SetStateAction<ScheduledPart[]>>;
    setSelectedTask: (task: ScheduledTask | null) => void;
    setSelectedPart: (part: ScheduledPart | null) => void;
  },
) {
  const placeAt = (slot: ScheduledSlot) => {
    if (!state.selectedTask) return;
    const parts = placeTaskIntoGrid({
      task: state.selectedTask,
      existing: d.manualParts,
      dayCount: d.days.length,
      sessionCount: d.sessions.length,
      now: d.now,
      limit: d.limit,
      minPiece: d.minPiece,
      startFrom: slot,
    });
    if (!parts) return;
    state.setPlaced((prev) => [...prev, ...parts]);
    raw.onPlace?.(state.selectedTask, parts);
    state.setSelectedTask(null);
  };

  /** 用户放置的片段直接移动；数据中的固定片段由使用者在 onMove 中更新 at */
  const moveTo = (slot: ScheduledSlot) => {
    const part = state.selectedPart;
    if (!part) return;
    if (!part.pinned) state.setPlaced((prev) => movePart(prev, part.key, slot));
    raw.onMove?.(part, slot);
    state.setSelectedPart(null);
  };

  const unschedule = () => {
    const part = state.selectedPart;
    if (!part) return;
    state.setPlaced((prev) => prev.filter((p) => p.taskId !== part.taskId));
    raw.onUnschedule?.(part.taskId);
    state.setSelectedPart(null);
  };

  return { placeAt, moveTo, unschedule };
}

export function useScheduleController(
  raw: ScheduledRunsBaseProps,
  tasks: readonly ScheduledTask[],
) {
  const [mode, setModeValue] = useControllable(
    raw.mode,
    raw.defaultMode ?? "auto",
    raw.onModeChange,
  );
  const [activeAgent, setActiveAgent] = useControllable<string | null>(
    raw.agentFilter,
    raw.defaultAgentFilter ?? null,
    raw.onAgentFilterChange,
  );
  const [placed, setPlaced] = useState<ScheduledPart[]>([]);
  const [selectedTask, setSelectedTask] = useState<ScheduledTask | null>(null);
  const [selectedPart, setSelectedPart] = useState<ScheduledPart | null>(null);
  const d = useScheduleDerived(raw, tasks, mode, placed);

  const setMode = (next: ScheduledRunsMode) => {
    if (next === mode) return;
    setModeValue(next);
    setSelectedTask(null);
    setSelectedPart(null);
    if (next === "auto") raw.onScheduled?.(d.autoResult.parts);
  };

  const actions = createScheduleActions(raw, d, {
    selectedTask,
    selectedPart,
    setPlaced,
    setSelectedTask,
    setSelectedPart,
  });

  return {
    ...d,
    mode,
    setMode,
    activeAgent,
    setActiveAgent,
    selectedTask,
    setSelectedTask,
    selectedPart,
    setSelectedPart,
    ...actions,
  };
}

export type ScheduleController = ReturnType<typeof useScheduleController>;
