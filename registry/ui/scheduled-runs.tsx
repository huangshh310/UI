// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";
import { type ComponentProps, useId, useMemo, useState } from "react";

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
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");
export type ScheduledRunsSurface = "clean" | "classic";
export type ScheduledRunsMode = "auto" | "manual";

export interface ScheduledSlot {
  day: number;
  session: number;
}

export interface ScheduledTask {
  id: string;
  title: string;
  usage: number;
  agent?: string;
  detail?: string;
  stats?: string;
  at?: ScheduledSlot;
}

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
  pinned: boolean;
}

export interface ScheduledDay {
  name: string;
  date?: string;
}

export interface ScheduledRunsProps extends Omit<ComponentProps<"div">, "children"> {
  tasks: readonly ScheduledTask[];
  days?: readonly (string | ScheduledDay)[];
  sessions?: readonly string[];
  now?: ScheduledSlot;
  limit?: number;
  minPiece?: number;
  agents?: readonly { name: string }[];
  defaultMode?: ScheduledRunsMode;
  title?: string;
  note?: string;
  onScheduled?: (parts: ScheduledPart[]) => void;
  onPlace?: (task: ScheduledTask, parts: ScheduledPart[]) => void;
  onMove?: (part: ScheduledPart, to: ScheduledSlot) => void;
  surface?: ScheduledRunsSurface;
}
const DEFAULT_DAYS: readonly ScheduledDay[] = [
  { name: "周二", date: "27" },
  { name: "周三", date: "28" },
  { name: "周四", date: "29" },
];

const DEFAULT_SESSIONS = ["07:00", "12:00", "17:00"] as const;

function normalizeDays(raw?: readonly (string | ScheduledDay)[]): ScheduledDay[] {
  const list = raw?.length ? raw : DEFAULT_DAYS;
  return list.map((item) => (typeof item === "string" ? { name: item } : item));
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
  const parts: ScheduledPart[] = [];
  const pending: ScheduledTask[] = [];

  for (const t of params.tasks) {
    if (t.at) {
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
    } else {
      pending.push(t);
    }
  }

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
  onChange: (next: ScheduledRunsMode) => void;
}) {
  const groupName = useId();
  const options: { value: ScheduledRunsMode; label: string }[] = [
    { value: "auto", label: "自动" },
    { value: "manual", label: "手动" },
  ];
  return (
    <fieldset className="m-0 inline-flex items-center rounded-lg bg-muted p-0.5 border-0">
      <legend className="sr-only">排期模式</legend>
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
  onToggle: (name: string) => void;
}) {
  if (props.agents.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1">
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
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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
    </div>
  );
}

interface SessionGridProps {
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
  onSelect,
}: {
  part: ScheduledPart;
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
        <span className="truncate">{part.agent ?? "代理"}</span>
        <span className="shrink-0 tabular-nums">{part.usage}%</span>
      </span>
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
            selected={p.selectedPartKey === part.key}
          />
        ))}
        {p.pendingTaskSelected && !p.past && p.used < p.limit && (
          <button
            type="button"
            onClick={() => p.onPickSlot({ day: p.dayIdx, session: p.sessionIdx })}
            className="m-0 cursor-pointer appearance-none rounded-md border border-dashed border-trail-strong/50 bg-trail-strong/10 px-2 py-1 text-[11px] font-medium text-trail-strong hover:bg-trail-strong/15"
          >
            排入此时段（余 {p.limit - p.used}%）
          </button>
        )}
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
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏支持键盘横向滚动浏览多日排期网格
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
  activeAgent: string | null;
  selectedTaskId: string | null;
  onSelect: (task: ScheduledTask) => void;
}

function PendingTaskButton({
  task,
  dim,
  selected,
  onSelect,
}: {
  task: ScheduledTask;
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
        {task.agent ?? "代理"}
        {task.detail ? ` · ${task.detail}` : ""}
      </span>
    </button>
  );
}

function PendingQueuePanel({ tasks, activeAgent, selectedTaskId, onSelect }: PendingQueueProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-muted/45 p-2.5 ring-1 ring-border/70">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">待排队列</span>
        <span className="rounded-full bg-card px-1.5 py-0.5 text-[10.5px] font-semibold text-card-foreground ring-1 ring-border tabular-nums">
          {tasks.length}
        </span>
      </div>
      {tasks.length === 0 ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">全部任务已排期</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {tasks.map((task) => (
            <PendingTaskButton
              key={task.id}
              dim={activeAgent !== null && task.agent !== activeAgent}
              onSelect={() => onSelect(task)}
              selected={selectedTaskId === task.id}
              task={task}
            />
          ))}
        </div>
      )}
    </div>
  );
}
const DEFAULT_NOW: ScheduledSlot = { day: 0, session: 0 };

function extractPinned(tasks: readonly ScheduledTask[]): ScheduledPart[] {
  return tasks
    .filter((t) => Boolean(t.at))
    .map((t) => ({
      key: `${t.id}#0`,
      taskId: t.id,
      title: t.title,
      usage: t.usage,
      agent: t.agent,
      detail: t.detail,
      stats: t.stats,
      day: t.at!.day,
      session: t.at!.session,
      partIndex: 0,
      partCount: 1,
      pinned: true,
    }));
}

function stripScheduledProps(raw: ScheduledRunsProps) {
  const {
    tasks: _t,
    days: _d,
    sessions: _s,
    now: _n,
    limit: _l,
    minPiece: _mp,
    agents: _a,
    defaultMode: _dm,
    title: _ti,
    note: _nt,
    onScheduled: _os,
    onPlace: _op,
    onMove: _om,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function SelectedPartBar({
  part,
  days,
  sessions,
}: {
  part: ScheduledPart;
  days: readonly ScheduledDay[];
  sessions: readonly string[];
}) {
  return (
    <div
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/55 px-3 py-2 text-xs ring-1 ring-border"
    >
      <span className="font-medium text-card-foreground">
        {part.title}
        <span className="ml-1.5 font-normal text-muted-foreground">
          · {part.agent ?? "代理"} · 占用 {part.usage}% 配额{part.detail ? ` · ${part.detail}` : ""}
        </span>
      </span>
      <span className="text-[11px] text-muted-foreground">
        {days[part.day]?.name} {sessions[part.session]}
      </span>
    </div>
  );
}

function resolveAgents(raw: ScheduledRunsProps): string[] {
  if (raw.agents?.length) return raw.agents.map((a) => a.name);
  return Array.from(new Set(raw.tasks.map((t) => t.agent).filter((a): a is string => Boolean(a))));
}

function useScheduleDerived(
  raw: ScheduledRunsProps,
  mode: ScheduledRunsMode,
  manualParts: ScheduledPart[],
) {
  const days = useMemo(() => normalizeDays(raw.days), [raw.days]);
  const sessions = raw.sessions?.length ? raw.sessions : DEFAULT_SESSIONS;
  const now = raw.now ?? DEFAULT_NOW;
  const limit = raw.limit ?? 100;
  const minPiece = raw.minPiece ?? 15;
  const autoResult = useMemo(
    () =>
      buildAutoSchedule({
        tasks: raw.tasks,
        dayCount: days.length,
        sessionCount: sessions.length,
        now,
        limit,
        minPiece,
      }),
    [raw.tasks, days.length, sessions.length, now, limit, minPiece],
  );
  const placedIds = useMemo(() => new Set(manualParts.map((p) => p.taskId)), [manualParts]);
  const activeParts = mode === "auto" ? autoResult.parts : manualParts;
  const pendingQueue =
    mode === "auto"
      ? autoResult.unscheduled
      : raw.tasks.filter((t) => !t.at && !placedIds.has(t.id));
  const usageMap = useMemo(() => computeSlotUsage(activeParts), [activeParts]);
  const agentList = useMemo(() => resolveAgents(raw), [raw]);
  return {
    days,
    sessions,
    now,
    limit,
    minPiece,
    autoResult,
    activeParts,
    pendingQueue,
    usageMap,
    agentList,
  };
}

function useScheduleController(raw: ScheduledRunsProps) {
  const [mode, setMode] = useState<ScheduledRunsMode>(raw.defaultMode ?? "auto");
  const [activeAgent, setActiveAgent] = useState<string | null>(null);
  const [manualParts, setManualParts] = useState<ScheduledPart[]>(() => extractPinned(raw.tasks));
  const [selectedTask, setSelectedTask] = useState<ScheduledTask | null>(null);
  const [selectedPart, setSelectedPart] = useState<ScheduledPart | null>(null);
  const d = useScheduleDerived(raw, mode, manualParts);

  const placeAt = (slot: ScheduledSlot) => {
    if (!selectedTask) return;
    const placed = placeTaskIntoGrid({
      task: selectedTask,
      existing: manualParts,
      dayCount: d.days.length,
      sessionCount: d.sessions.length,
      now: d.now,
      limit: d.limit,
      minPiece: d.minPiece,
      startFrom: slot,
    });
    if (!placed) return;
    setManualParts((prev) => [...prev, ...placed]);
    raw.onPlace?.(selectedTask, placed);
    setSelectedTask(null);
  };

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
    placeAt,
  };
}

function ScheduleHeaderBar({
  raw,
  c,
}: {
  raw: ScheduledRunsProps;
  c: ReturnType<typeof useScheduleController>;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-baseline gap-2">
        <span className="text-sm font-semibold text-card-foreground">
          {raw.title ?? "本周排期"}
        </span>
        {raw.note && <span className="text-xs text-muted-foreground">{raw.note}</span>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <AgentFilterGroup
          agents={c.agentList}
          activeAgent={c.activeAgent}
          onToggle={(name) => c.setActiveAgent((cur) => (cur === name ? null : name))}
        />
        <span className="text-xs text-muted-foreground tabular-nums">
          {raw.tasks.length} 项任务
        </span>
        <ModeSwitch
          mode={c.mode}
          onChange={(next) => {
            c.setMode(next);
            c.setSelectedTask(null);
            c.setSelectedPart(null);
            if (next === "auto") raw.onScheduled?.(c.autoResult.parts);
          }}
        />
      </div>
    </div>
  );
}

export function ScheduledRuns(raw: ScheduledRunsProps) {
  const c = useScheduleController(raw);
  return (
    <div
      {...stripScheduledProps(raw)}
      data-slot="scheduled-runs"
      data-surface={raw.surface ?? "clean"}
      className={cn(srRoot, raw.className)}
    >
      <div className={srFrame}>
        <div className={srInner}>
          <ScheduleHeaderBar c={c} raw={raw} />
          <div className="grid grid-cols-1 gap-3 @min-[40rem]/sr:grid-cols-[13.5rem_minmax(0,1fr)]">
            <PendingQueuePanel
              tasks={c.pendingQueue}
              activeAgent={c.activeAgent}
              selectedTaskId={c.selectedTask?.id ?? null}
              onSelect={(task) => {
                c.setMode("manual");
                c.setSelectedPart(null);
                c.setSelectedTask((cur) => (cur?.id === task.id ? null : task));
              }}
            />
            <SessionCalendarGrid
              days={c.days}
              sessions={c.sessions}
              now={c.now}
              limit={c.limit}
              parts={c.activeParts}
              usageMap={c.usageMap}
              activeAgent={c.activeAgent}
              selectedPartKey={c.selectedPart?.key ?? null}
              pendingTaskSelected={Boolean(c.selectedTask)}
              onSelectPart={(part) => {
                c.setSelectedTask(null);
                c.setSelectedPart((cur) => (cur?.key === part.key ? null : part));
              }}
              onPickSlot={c.placeAt}
            />
          </div>
          {c.selectedPart && (
            <SelectedPartBar part={c.selectedPart} days={c.days} sessions={c.sessions} />
          )}
        </div>
      </div>
    </div>
  );
}
