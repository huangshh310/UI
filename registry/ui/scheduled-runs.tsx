// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ScheduledRuns：按时段配额把任务自动或手动排入多日网格。任务数据由使用者提供（data，可经 adapter 转换），
 * 组件负责排布、筛选、加载 / 空 / 错误状态，放置、移动与移出排期经回调通知使用者。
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
import { Sparkles } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const srRoot = "group/sr @container/sr w-full font-sans text-card-foreground";

export const srFrame = [
  "overflow-hidden rounded-2xl bg-card p-3.5 ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/sr:rounded-[20px] group-data-[surface=classic]/sr:bg-muted/80 group-data-[surface=classic]/sr:p-2",
].join(" ");

export const srInner = [
  "flex flex-col gap-3",
  "group-data-[surface=classic]/sr:rounded-2xl group-data-[surface=classic]/sr:bg-card group-data-[surface=classic]/sr:p-3.5 group-data-[surface=classic]/sr:ring-1 group-data-[surface=classic]/sr:ring-border/80",
].join(" ");

export const srTaskCard = [
  "m-0 flex w-full cursor-pointer appearance-none flex-col gap-1 rounded-lg border-0 bg-card p-2 text-start font-sans text-xs",
  "ring-1 ring-border shadow-2xs transition-[opacity,box-shadow] hover:ring-ring/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");
export type ScheduledRunsSurface = "clean" | "classic";
export type ScheduledRunsMode = "auto" | "manual";

/** 网格坐标：days 与 sessions 的下标 */
export interface ScheduledSlot {
  day: number;
  session: number;
}

/** 待排程任务：组件数据模型的列表条目 */
export interface ScheduledTask {
  id: string;
  title: string;
  /** 占用单时段配额的百分比，超过 limit 时自动跨时段拆分 */
  usage: number;
  agent?: string;
  detail?: string;
  stats?: string;
  /** 已固定的时段 */
  at?: ScheduledSlot;
}

/** 排入网格的任务片段 */
export interface ScheduledPart {
  key: string;
  taskId: string;
  title: string;
  usage: number;
  agent?: string;
  detail?: string;
  stats?: string;
  day: number;
  session: number;
  partIndex: number;
  partCount: number;
  /** 来自任务 at 字段的固定片段 */
  pinned: boolean;
}

export interface ScheduledDay {
  name: string;
  date?: string;
}

/** 组件内部生成的全部文案，继承数据状态文案 */
export interface ScheduledRunsLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  modeGroup: string;
  auto: string;
  manual: string;
  /** 任务未指定 agent 时的占位名 */
  agentFallback: string;
  agentFilter: string;
  taskCount: (count: number) => string;
  pendingQueue: string;
  allScheduled: string;
  placeHere: (free: number) => string;
  moveHere: string;
  unschedule: string;
  usageDetail: (usage: number) => string;
}

export interface ScheduledRunsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 排程日期列 */
  days: readonly (string | ScheduledDay)[];
  /** 每日时段分组标签 */
  sessions: readonly string[];
  /** 当前所处时段，之前的时段不可排入 */
  now?: ScheduledSlot;
  /** 单时段配额上限 */
  limit?: number;
  /** 跨时段拆分的最小片段 */
  minPiece?: number;
  /** 代理筛选项；缺省时从任务 agent 汇总 */
  agents?: readonly { name: string }[];
  /** 受控的排程模式 */
  mode?: ScheduledRunsMode;
  /** 非受控的初始排程模式 */
  defaultMode?: ScheduledRunsMode;
  onModeChange?: (mode: ScheduledRunsMode) => void;
  /** 受控的代理筛选，null 表示不筛选 */
  agentFilter?: string | null;
  /** 非受控的初始代理筛选 */
  defaultAgentFilter?: string | null;
  onAgentFilterChange?: (agent: string | null) => void;
  /** 标题 */
  title?: ReactNode;
  note?: ReactNode;
  /** 切换到自动模式时回调自动排布结果 */
  onScheduled?: (parts: ScheduledPart[]) => void;
  /** 手动模式下把待排任务放入时段后回调 */
  onPlace?: (task: ScheduledTask, parts: ScheduledPart[]) => void;
  /** 提供时手动模式下选中片段可移到其他时段 */
  onMove?: (part: ScheduledPart, to: ScheduledSlot) => void;
  /** 提供时手动模式下选中片段可移出排期 */
  onUnschedule?: (taskId: string) => void;
  surface?: ScheduledRunsSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<ScheduledRunsLabels>;
}

export type ScheduledRunsProps<TSource = readonly ScheduledTask[]> = ScheduledRunsBaseProps &
  DataSourceProps<readonly ScheduledTask[], TSource>;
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

function normalizeDays(raw: readonly (string | ScheduledDay)[]): ScheduledDay[] {
  return raw.map((item) => (typeof item === "string" ? { name: item } : item));
}

/** 任务 at 字段对应的固定片段 */
function extractPinned(tasks: readonly ScheduledTask[]): ScheduledPart[] {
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

function isPastSlot(day: number, session: number, now: ScheduledSlot): boolean {
  return day < now.day || (day === now.day && session < now.session);
}

function buildSlotKey(day: number, session: number): string {
  return `${day}:${session}`;
}

function computeSlotUsage(parts: readonly ScheduledPart[]): Map<string, number> {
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

function placeTaskIntoGrid(params: {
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

function buildAutoSchedule(params: {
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
function ModeSwitch(props: {
  mode: ScheduledRunsMode;
  labels: ScheduledRunsLabels;
  onChange: (next: ScheduledRunsMode) => void;
}) {
  const groupName = useId();
  const options: { value: ScheduledRunsMode; label: string }[] = [
    { value: "auto", label: props.labels.auto },
    { value: "manual", label: props.labels.manual },
  ];
  return (
    <fieldset
      data-slot="scheduled-runs-mode"
      className="m-0 inline-flex items-center rounded-lg bg-muted p-0.5 border-0"
    >
      <legend className="sr-only">{props.labels.modeGroup}</legend>
      {options.map((opt) => {
        const active = props.mode === opt.value;
        return (
          <label
            key={opt.value}
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              active
                ? "bg-card text-card-foreground shadow-2xs"
                : "text-muted-foreground hover:text-card-foreground",
            )}
          >
            <input
              type="radio"
              name={groupName}
              value={opt.value}
              checked={active}
              onChange={() => props.onChange(opt.value)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            {opt.value === "auto" && <Sparkles size={11} aria-hidden="true" />}
            <span>{opt.label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function AgentFilterGroup(props: {
  agents: readonly string[];
  activeAgent: string | null;
  label: string;
  onToggle: (name: string) => void;
}) {
  if (props.agents.length === 0) return null;
  return (
    <fieldset
      aria-label={props.label}
      data-slot="scheduled-runs-agents"
      className="m-0 flex min-w-0 flex-wrap items-center gap-1 border-0 p-0"
    >
      {props.agents.map((name) => {
        const active = props.activeAgent === name;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={active}
            onClick={() => props.onToggle(name)}
            className={cn(
              "m-0 inline-flex cursor-pointer appearance-none items-center gap-1 rounded-full border-0 px-2 py-0.5 text-[11px] font-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
              active
                ? "bg-trail-strong/15 text-trail-strong ring-1 ring-trail-strong/40"
                : "bg-muted text-muted-foreground hover:text-card-foreground",
            )}
          >
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
            <span>{name}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

interface SessionGridProps {
  labels: ScheduledRunsLabels;
  /** 手动模式下正在移动的片段（仅提供 onMove 时） */
  movingPart: ScheduledPart | null;
  onMoveSlot: (slot: ScheduledSlot) => void;
  days: readonly ScheduledDay[];
  sessions: readonly string[];
  now: ScheduledSlot;
  limit: number;
  parts: readonly ScheduledPart[];
  usageMap: Map<string, number>;
  activeAgent: string | null;
  selectedPartKey: string | null;
  pendingTaskSelected: boolean;
  onSelectPart: (part: ScheduledPart) => void;
  onPickSlot: (slot: ScheduledSlot) => void;
}

interface SessionCellProps {
  labels: ScheduledRunsLabels;
  movingPart: ScheduledPart | null;
  onMoveSlot: (slot: ScheduledSlot) => void;
  dayIdx: number;
  sessionIdx: number;
  past: boolean;
  isNow: boolean;
  limit: number;
  used: number;
  cellParts: readonly ScheduledPart[];
  activeAgent: string | null;
  selectedPartKey: string | null;
  pendingTaskSelected: boolean;
  onSelectPart: (part: ScheduledPart) => void;
  onPickSlot: (slot: ScheduledSlot) => void;
}

function SessionPartButton({
  part,
  dim,
  selected,
  agentFallback,
  onSelect,
}: {
  part: ScheduledPart;
  agentFallback: string;
  dim: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(srTaskCard, dim && "opacity-35", selected && "ring-2 ring-trail-strong")}
    >
      <span className="flex items-center justify-between gap-1">
        <span className="truncate font-semibold text-card-foreground">{part.title}</span>
        {part.partCount > 1 && (
          <span className="shrink-0 rounded bg-trail-strong/12 px-1 text-[10px] font-semibold text-trail-strong tabular-nums">
            {part.partIndex + 1}/{part.partCount}
          </span>
        )}
      </span>
      <span className="flex items-center justify-between gap-1 text-[10.5px] text-muted-foreground">
        <span className="truncate">{part.agent ?? agentFallback}</span>
        <span className="shrink-0 tabular-nums">{part.usage}%</span>
      </span>
    </button>
  );
}

const slotActionCls =
  "m-0 cursor-pointer appearance-none rounded-md border border-dashed border-trail-strong/50 bg-trail-strong/10 px-2 py-1 text-[11px] font-medium text-trail-strong hover:bg-trail-strong/15 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

/** 时段内的放置 / 移动入口 */
function SlotActions(p: SessionCellProps) {
  if (p.past) return null;
  const slot = { day: p.dayIdx, session: p.sessionIdx };
  if (p.pendingTaskSelected && p.used < p.limit) {
    return (
      <button type="button" onClick={() => p.onPickSlot(slot)} className={slotActionCls}>
        {p.labels.placeHere(p.limit - p.used)}
      </button>
    );
  }
  const moving = p.movingPart;
  if (!moving || (moving.day === p.dayIdx && moving.session === p.sessionIdx)) return null;
  if (p.used + moving.usage > p.limit) return null;
  return (
    <button type="button" onClick={() => p.onMoveSlot(slot)} className={slotActionCls}>
      {p.labels.moveHere}
    </button>
  );
}

function SessionCell(p: SessionCellProps) {
  const fillPct = Math.min(100, Math.round((p.used / Math.max(1, p.limit)) * 100));
  return (
    <div
      className={cn(
        "relative flex min-h-[6.25rem] flex-col justify-between gap-1.5 rounded-xl p-1.5 ring-1",
        p.past ? "bg-muted/25 ring-border/45" : "bg-muted/45 ring-border/70",
      )}
    >
      {p.isNow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 inset-x-1 flex items-center"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
          <span className="h-[1.5px] flex-1 bg-destructive" />
        </span>
      )}
      <div className="flex flex-col gap-1">
        {p.cellParts.map((part) => (
          <SessionPartButton
            key={part.key}
            dim={p.activeAgent !== null && part.agent !== p.activeAgent}
            onSelect={() => p.onSelectPart(part)}
            part={part}
            agentFallback={p.labels.agentFallback}
            selected={p.selectedPartKey === part.key}
          />
        ))}
        <SlotActions {...p} />
      </div>
      <div aria-hidden="true" className="h-1 w-full overflow-hidden rounded-full bg-border/70">
        <span
          style={{ width: `${fillPct}%` }}
          className={cn(
            "block h-full rounded-full",
            fillPct >= 95 ? "bg-warning" : "bg-trail-strong/75",
          )}
        />
      </div>
    </div>
  );
}

function CalendarDayHeader({ days, cols }: { days: readonly ScheduledDay[]; cols: string }) {
  return (
    <div style={{ gridTemplateColumns: cols }} className="mb-1.5 grid gap-2">
      <span aria-hidden="true" />
      {days.map((d) => (
        <div
          key={`${d.name}-${d.date ?? ""}`}
          className="rounded-lg bg-muted/50 px-2 py-1 text-[11px] font-semibold text-muted-foreground"
        >
          <span>{d.name}</span>
          {d.date && <span className="ml-1 text-card-foreground tabular-nums">{d.date}</span>}
        </div>
      ))}
    </div>
  );
}

function SessionCalendarGrid(props: SessionGridProps) {
  const { days, sessions, now, limit, parts, usageMap } = props;
  const cols = `46px repeat(${days.length}, minmax(0, 1fr))`;

  return (
    <div
      data-slot="scheduled-runs-grid"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏支持键盘横向滚动浏览多日排期网格
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="min-w-[28rem]">
        <CalendarDayHeader cols={cols} days={days} />
        <div className="flex flex-col gap-2">
          {sessions.map((timeLabel, sIdx) => (
            <div key={timeLabel} style={{ gridTemplateColumns: cols }} className="grid gap-2">
              <span className="pt-1 text-[11px] text-muted-foreground tabular-nums">
                {timeLabel}
              </span>
              {days.map((d, dIdx) => (
                <SessionCell
                  key={`${d.name}-${timeLabel}`}
                  labels={props.labels}
                  movingPart={props.movingPart}
                  onMoveSlot={props.onMoveSlot}
                  activeAgent={props.activeAgent}
                  cellParts={parts.filter((p) => p.day === dIdx && p.session === sIdx)}
                  dayIdx={dIdx}
                  isNow={dIdx === now.day && sIdx === now.session}
                  limit={limit}
                  onPickSlot={props.onPickSlot}
                  onSelectPart={props.onSelectPart}
                  past={isPastSlot(dIdx, sIdx, now)}
                  pendingTaskSelected={props.pendingTaskSelected}
                  selectedPartKey={props.selectedPartKey}
                  sessionIdx={sIdx}
                  used={usageMap.get(buildSlotKey(dIdx, sIdx)) ?? 0}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
interface PendingQueueProps {
  tasks: readonly ScheduledTask[];
  labels: ScheduledRunsLabels;
  activeAgent: string | null;
  selectedTaskId: string | null;
  onSelect: (task: ScheduledTask) => void;
}

function PendingTaskButton({
  task,
  dim,
  selected,
  agentFallback,
  onSelect,
}: {
  task: ScheduledTask;
  agentFallback: string;
  dim: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(srTaskCard, dim && "opacity-35", selected && "ring-2 ring-trail-strong")}
    >
      <span className="flex items-center justify-between gap-1.5">
        <span className="truncate font-semibold text-card-foreground">{task.title}</span>
        <span className="shrink-0 rounded bg-muted px-1 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
          {task.usage}%
        </span>
      </span>
      <span className="truncate text-[11px] text-muted-foreground">
        {task.agent ?? agentFallback}
        {task.detail ? ` · ${task.detail}` : ""}
      </span>
    </button>
  );
}

function PendingQueuePanel({
  tasks,
  labels,
  activeAgent,
  selectedTaskId,
  onSelect,
}: PendingQueueProps) {
  return (
    <div
      data-slot="scheduled-runs-queue"
      className="flex flex-col gap-2 rounded-xl bg-muted/45 p-2.5 ring-1 ring-border/70"
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">{labels.pendingQueue}</span>
        <span className="rounded-full bg-card px-1.5 py-0.5 text-[10.5px] font-semibold text-card-foreground ring-1 ring-border tabular-nums">
          {tasks.length}
        </span>
      </div>
      {tasks.length === 0 ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">{labels.allScheduled}</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {tasks.map((task) => (
            <PendingTaskButton
              key={task.id}
              dim={activeAgent !== null && task.agent !== activeAgent}
              onSelect={() => onSelect(task)}
              selected={selectedTaskId === task.id}
              task={task}
              agentFallback={labels.agentFallback}
            />
          ))}
        </div>
      )}
    </div>
  );
}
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

function useScheduleController(raw: ScheduledRunsBaseProps, tasks: readonly ScheduledTask[]) {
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

type ScheduleController = ReturnType<typeof useScheduleController>;
const NO_TASKS: readonly ScheduledTask[] = [];

const barBtn =
  "m-0 cursor-pointer appearance-none rounded-md border-0 bg-card px-2 py-1 text-[11px] font-medium text-card-foreground ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

function stripScheduledProps<TSource>(raw: ScheduledRunsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    days: _d,
    sessions: _s,
    now: _n,
    limit: _l,
    minPiece: _mp,
    agents: _a,
    mode: _m,
    defaultMode: _dm,
    onModeChange: _omc,
    agentFilter: _af,
    defaultAgentFilter: _daf,
    onAgentFilterChange: _oafc,
    title: _ti,
    note: _nt,
    onScheduled: _os,
    onPlace: _op,
    onMove: _om,
    onUnschedule: _ou,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface SelectedPartBarProps {
  part: ScheduledPart;
  days: readonly ScheduledDay[];
  sessions: readonly string[];
  labels: ScheduledRunsLabels;
  onUnschedule?: () => void;
}

function SelectedPartBar({ part, days, sessions, labels, onUnschedule }: SelectedPartBarProps) {
  const detail = part.detail ? ` · ${part.detail}` : "";
  return (
    <div
      data-slot="scheduled-runs-selection"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/55 px-3 py-2 text-xs ring-1 ring-border"
    >
      <span className="font-medium text-card-foreground">
        {part.title}
        <span className="ml-1.5 font-normal text-muted-foreground">
          · {part.agent ?? labels.agentFallback} · {labels.usageDetail(part.usage)}
          {detail}
        </span>
      </span>
      <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
        {days[part.day]?.name} {sessions[part.session]}
        {onUnschedule && (
          <button type="button" onClick={onUnschedule} className={barBtn}>
            {labels.unschedule}
          </button>
        )}
      </span>
    </div>
  );
}

interface HeaderProps {
  raw: ScheduledRunsBaseProps;
  c: ScheduleController;
  labels: ScheduledRunsLabels;
  taskCount: number | null;
}

function ScheduleHeaderBar({ raw, c, labels, taskCount }: HeaderProps) {
  return (
    <div
      data-slot="scheduled-runs-header"
      className="flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex items-baseline gap-2">
        <span className="text-sm font-semibold text-card-foreground">
          {raw.title ?? labels.title}
        </span>
        {raw.note && <span className="text-xs text-muted-foreground">{raw.note}</span>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <AgentFilterGroup
          agents={c.agentList}
          activeAgent={c.activeAgent}
          label={labels.agentFilter}
          onToggle={(name) => c.setActiveAgent(c.activeAgent === name ? null : name)}
        />
        {taskCount !== null && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {labels.taskCount(taskCount)}
          </span>
        )}
        <ModeSwitch mode={c.mode} labels={labels} onChange={c.setMode} />
      </div>
    </div>
  );
}

interface BodyProps {
  raw: ScheduledRunsBaseProps;
  c: ScheduleController;
  labels: ScheduledRunsLabels;
}

function ScheduleBody({ raw, c, labels }: BodyProps) {
  const manual = c.mode === "manual";
  const movingPart = manual && raw.onMove ? c.selectedPart : null;
  return (
    <>
      <div className="grid grid-cols-1 gap-3 @min-[40rem]/sr:grid-cols-[13.5rem_minmax(0,1fr)]">
        <PendingQueuePanel
          tasks={c.pendingQueue}
          labels={labels}
          activeAgent={c.activeAgent}
          selectedTaskId={c.selectedTask?.id ?? null}
          onSelect={(task) => {
            c.setMode("manual");
            c.setSelectedPart(null);
            c.setSelectedTask(c.selectedTask?.id === task.id ? null : task);
          }}
        />
        <SessionCalendarGrid
          labels={labels}
          days={c.days}
          sessions={c.sessions}
          now={c.now}
          limit={c.limit}
          parts={c.activeParts}
          usageMap={c.usageMap}
          activeAgent={c.activeAgent}
          selectedPartKey={c.selectedPart?.key ?? null}
          pendingTaskSelected={Boolean(c.selectedTask)}
          movingPart={movingPart}
          onMoveSlot={c.moveTo}
          onSelectPart={(part) => {
            c.setSelectedTask(null);
            c.setSelectedPart(c.selectedPart?.key === part.key ? null : part);
          }}
          onPickSlot={c.placeAt}
        />
      </div>
      {c.selectedPart && (
        <SelectedPartBar
          part={c.selectedPart}
          days={c.days}
          sessions={c.sessions}
          labels={labels}
          onUnschedule={manual && raw.onUnschedule ? c.unschedule : undefined}
        />
      )}
    </>
  );
}

function ScheduleDataRegion(props: BodyProps & { status: DataStatus }) {
  const { raw, status, labels } = props;
  return (
    <DataState
      status={status}
      error={raw.error}
      onRetry={raw.onRetry}
      loadingState={raw.loadingState}
      emptyState={raw.emptyState}
      errorState={raw.errorState}
      labels={labels}
      skeletonRows={5}
    >
      <ScheduleBody {...props} />
    </DataState>
  );
}

export function ScheduledRuns<TSource = readonly ScheduledTask[]>(
  raw: ScheduledRunsProps<TSource>,
) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, !data || data.length === 0);
  const tasks = status === "success" ? (data ?? NO_TASKS) : NO_TASKS;
  const labels = useMemo(() => ({ ...DEFAULT_SCHEDULED_RUNS_LABELS, ...raw.labels }), [raw.labels]);
  const c = useScheduleController(raw, tasks);
  return (
    <div
      {...stripScheduledProps(raw)}
      data-slot="scheduled-runs"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(srRoot, raw.className)}
    >
      <div className={srFrame}>
        <div className={srInner}>
          <ScheduleHeaderBar
            c={c}
            raw={raw}
            labels={labels}
            taskCount={status === "success" ? tasks.length : null}
          />
          <ScheduleDataRegion raw={raw} c={c} labels={labels} status={status} />
        </div>
      </div>
    </div>
  );
}
