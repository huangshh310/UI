"use client";

/**
 * ScheduledRuns：按时段配额把任务自动或手动排入多日网格。任务数据由使用者提供（data，可经 adapter 转换），
 * 组件负责排布、筛选、加载 / 空 / 错误状态，放置、移动与移出排期经回调通知使用者。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { DEFAULT_SCHEDULED_RUNS_LABELS } from "./scheduled-runs.model.js";
import { AgentFilterGroup, ModeSwitch, SessionCalendarGrid } from "./scheduled-runs.parts.js";
import { PendingQueuePanel } from "./scheduled-runs.queue.js";
import { useScheduleController, type ScheduleController } from "./scheduled-runs.state.js";
import type {
  ScheduledDay,
  ScheduledPart,
  ScheduledRunsBaseProps,
  ScheduledRunsLabels,
  ScheduledRunsProps,
  ScheduledTask,
} from "./scheduled-runs.types.js";
import { srFrame, srInner, srRoot } from "./scheduled-runs.variants.js";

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
