"use client";

/**
 * DelegateBoard：智能体任务分配看板。
 * 数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 支持手动拖拽/键盘指派、自动派发模式、预计完成时间与费用预览及加载/空/错误状态。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { BoardHeader } from "./delegate-board.header.js";
import {
  DEFAULT_DELEGATE_BOARD_LABELS,
  formatDelegateAmount,
  formatDelegateTime,
  groupTasks,
  type BoardActions,
  type Dispatch,
} from "./delegate-board.model.js";
import { Queues } from "./delegate-board.queues.js";
import type {
  DelegateBoardData,
  DelegateBoardLabels,
  DelegateBoardProps,
  DelegateMode,
  DelegateSuggestion,
  DelegateTask,
} from "./delegate-board.types.js";
import { delegateBoardVariants } from "./delegate-board.variants.js";

function nativeDivProps<TSource>(props: DelegateBoardProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    now: _now,
    mode: _mode,
    defaultMode: _defaultMode,
    onModeChange: _onModeChange,
    onAssign: _onAssign,
    suggestion: _suggestion,
    formatValue: _formatValue,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useClock(now: number | undefined) {
  const [time, tick] = useState<number>();
  useEffect(() => {
    if (now !== undefined) return;
    const first = requestAnimationFrame(() => tick(Date.now()));
    const clock = setInterval(() => tick(Date.now()), 15000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(clock);
    };
  }, [now]);
  return now ?? time;
}

function useAuto(next: Dispatch | undefined, assign: BoardActions["assign"]) {
  const scheduled = useRef(assign);
  useEffect(() => {
    scheduled.current = assign;
  }, [assign]);
  useEffect(() => {
    if (!next) return;
    const timer = setTimeout(() => scheduled.current(next.task, next.target), 1000);
    return () => clearTimeout(timer);
  }, [next]);
}

function useTaskFocus() {
  const root = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  useEffect(() => {
    if (pending.current === null) return;
    const item = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>("[data-delegate-task]") ?? [],
    ).find((n) => n.dataset.delegateTask === pending.current);
    item?.focus({ preventScroll: true });
    pending.current = null;
  });
  return {
    root,
    requestFocus: (id: string) => {
      pending.current = id;
    },
  };
}

interface AllocationArgs {
  data: DelegateBoardData;
  onAssign?: (taskId: string, agentId: string | null) => void;
  now?: number;
  formatValue: (amount: number) => string;
  formatDate: (date: Date, options: { nextDay: boolean }) => string;
  labels: DelegateBoardLabels;
  suggestion?: DelegateSuggestion | null;
  automatic: boolean;
}

function resolveSelected(
  picked: Dispatch | undefined,
  suggestion: DelegateSuggestion | null | undefined,
  data: DelegateBoardData,
): Dispatch | undefined {
  if (picked) return picked;
  const suggested = data.tasks.find((t) => t.id === suggestion?.taskId);
  if (!suggested) return undefined;
  return { task: suggested, target: data.agents.findIndex((a) => a.id === suggestion?.agentId) };
}

function useAllocation(args: AllocationArgs) {
  const { data, onAssign, now, formatValue, formatDate, labels, suggestion, automatic } = args;
  const [picked, setPicked] = useState<Dispatch>();
  const [announcement, say] = useState("");
  const view = useMemo(() => groupTasks(data.agents, data.tasks), [data.agents, data.tasks]);
  const { root, requestFocus } = useTaskFocus();
  const interactive = Boolean(onAssign);

  function assign(task: DelegateTask, target: number) {
    if (!onAssign) return;
    const agent = data.agents[target];
    setPicked(undefined);
    if (!automatic) requestFocus(task.id);
    onAssign(task.id, agent?.id ?? null);
    say(labels.assignedAnnouncement(task.title, agent?.name ?? labels.unassignedTarget));
  }
  function pick(task: DelegateTask, target: number) {
    if (!interactive || (picked?.task === task && picked.target === target)) return;
    setPicked({ task, target });
    say(labels.pickedAnnouncement(task.title));
  }
  useAuto(interactive && automatic && !picked ? view.auto : undefined, assign);
  const actions: BoardActions = {
    interactive,
    selected: resolveSelected(picked, suggestion, data),
    assign,
    pick,
    cancel: () => (setPicked(undefined), say(labels.cancelledAnnouncement)),
    instructions: useId(),
    now: useClock(now),
    formatValue,
    formatDate,
    labels,
    automatic,
  };
  return { view, actions, announcement, root };
}

function BoardBody(props: AllocationArgs) {
  const { view, actions, root, announcement } = useAllocation(props);
  return (
    <div ref={root}>
      <Queues view={view} actions={actions} />
      <span className="sr-only" id={actions.instructions}>
        {props.labels.instructions}
      </span>
      <output className="sr-only">{announcement}</output>
    </div>
  );
}

function useBoardMode(
  mode: DelegateMode | undefined,
  defaultMode: DelegateMode | undefined,
  onModeChange: ((next: DelegateMode) => void) | undefined,
) {
  const [internalMode, setInternalMode] = useState<DelegateMode>(defaultMode ?? "manual");
  const currentMode = mode ?? internalMode;
  const toggle = () => {
    const next: DelegateMode = currentMode === "auto" ? "manual" : "auto";
    if (mode === undefined) setInternalMode(next);
    onModeChange?.(next);
  };
  return { currentMode, automatic: currentMode === "auto", toggle };
}

function BoardRegion<TSource>({
  props,
  data,
  dataStatus,
  labels,
  automatic,
}: {
  props: DelegateBoardProps<TSource>;
  data: DelegateBoardData | undefined;
  dataStatus: DataStatus;
  labels: DelegateBoardLabels;
  automatic: boolean;
}) {
  return (
    <DataState
      status={dataStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
      className="px-4 py-6"
    >
      {data && (
        <BoardBody
          data={data}
          onAssign={props.onAssign}
          now={props.now}
          formatValue={props.formatValue ?? formatDelegateAmount}
          formatDate={props.formatDate ?? formatDelegateTime}
          labels={labels}
          suggestion={props.suggestion}
          automatic={automatic}
        />
      )}
    </DataState>
  );
}

export function DelegateBoard<TSource = DelegateBoardData>(props: DelegateBoardProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (data.agents.length === 0 && data.tasks.length === 0);
  const dataStatus = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_DELEGATE_BOARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const { currentMode, automatic, toggle } = useBoardMode(
    props.mode,
    props.defaultMode,
    props.onModeChange,
  );

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="delegate-board"
      data-status={dataStatus}
      data-mode={currentMode}
      aria-busy={dataStatus === "loading" || undefined}
      className={cn(delegateBoardVariants, props.className)}
    >
      <BoardHeader
        title={props.title ?? labels.title}
        automatic={automatic}
        interactive={Boolean(props.onAssign)}
        dataStatus={dataStatus}
        labels={labels}
        toggle={toggle}
      />
      <BoardRegion
        props={props}
        data={data}
        dataStatus={dataStatus}
        labels={labels}
        automatic={automatic}
      />
    </div>
  );
}
