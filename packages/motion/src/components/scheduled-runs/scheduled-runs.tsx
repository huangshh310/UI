"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import {
  buildAutoSchedule,
  computeSlotUsage,
  DEFAULT_SESSIONS,
  normalizeDays,
  placeTaskIntoGrid,
} from "./scheduled-runs.model.js";
import { AgentFilterGroup, ModeSwitch, SessionCalendarGrid } from "./scheduled-runs.parts.js";
import { PendingQueuePanel } from "./scheduled-runs.queue.js";
import type {
  ScheduledDay,
  ScheduledPart,
  ScheduledRunsMode,
  ScheduledRunsProps,
  ScheduledSlot,
  ScheduledTask,
} from "./scheduled-runs.types.js";
import { srFrame, srInner, srRoot } from "./scheduled-runs.variants.js";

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
