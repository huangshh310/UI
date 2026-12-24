"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type FocusEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  clampTaskProgress,
  computeStageHeight,
  DEFAULT_AGENT_TASK_QUEUE_LABELS,
  omitAgentTaskQueueProps,
  prioritizeTaskJob,
  removeTaskJob,
  resolveAgentTaskQueueData,
} from "./agent-task-queue.a-model.js";
import { TaskQueueCard } from "./agent-task-queue.c-card.js";
import { TaskQueueFooter, TaskQueueHeader } from "./agent-task-queue.d-chrome.js";
import type {
  AgentTaskQueueData,
  AgentTaskQueueLabels,
  AgentTaskQueueProps,
  TaskQueueJob,
  TaskQueueRenderContext,
} from "./agent-task-queue.types.js";
import {
  AGENT_TASK_QUEUE_CSS,
  ATQ_CLS,
  ATQ_STAGE_DURATION,
  ATQ_STAGE_EASE,
  atqRootClass,
  atqStateWrapClass,
} from "./agent-task-queue.variants.js";

function useTaskQueueHold(activeOpen: boolean, onHoldChange?: (held: boolean) => void) {
  const [hovered, setHovered] = useState(false);
  const [focusedWithin, setFocusedWithin] = useState(false);
  const held = activeOpen && (hovered || focusedWithin);
  const prevHeldRef = useRef(false);

  useEffect(() => {
    if (prevHeldRef.current === held) return;
    prevHeldRef.current = held;
    onHoldChange?.(held);
  }, [held, onHoldChange]);

  const onMouseEnter = useCallback(() => setHovered(true), []);
  const onMouseLeave = useCallback(() => setHovered(false), []);
  const onFocus = useCallback(() => setFocusedWithin(true), []);
  const onBlur = useCallback((event: FocusEvent<HTMLOListElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocusedWithin(false);
    }
  }, []);
  const resetHold = useCallback(() => {
    setHovered(false);
    setFocusedWithin(false);
  }, []);

  return { held, onMouseEnter, onMouseLeave, onFocus, onBlur, resetHold };
}

function useTaskQueueModel<TSource>(props: AgentTaskQueueProps<TSource>) {
  const stageId = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const surface = props.surface ?? "clean";
  const adapted = useAdaptedData<AgentTaskQueueData, TSource>(props);
  const { agent, jobs, completedToday, onOpenChange } = props;
  const resolved = resolveAgentTaskQueueData({ agent, jobs, completedToday }, adapted);
  const status = resolveDataStatus(props.status, !resolved || resolved.jobs.length === 0);
  const labels = useMemo<AgentTaskQueueLabels>(
    () => ({ ...DEFAULT_AGENT_TASK_QUEUE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalOpen, setInternalOpen] = useState(Boolean(props.defaultOpen));
  const isControlled = props.open !== undefined;
  const waitingCount = resolved ? Math.max(0, resolved.jobs.length - 1) : 0;
  const activeOpen = (props.open ?? internalOpen) && waitingCount > 0;
  const hold = useTaskQueueHold(activeOpen, props.onHoldChange);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!next) hold.resetHold();
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [hold, isControlled, onOpenChange],
  );

  const ctx = useMemo<TaskQueueRenderContext>(
    () => ({ stageId, surface, labels, reducedMotion }),
    [stageId, surface, labels, reducedMotion],
  );

  return { resolved, status, labels, surface, waitingCount, activeOpen, setOpen, hold, ctx };
}

interface TaskQueueStageProps {
  data: AgentTaskQueueData;
  waitingCount: number;
  isOpen: boolean;
  hold: ReturnType<typeof useTaskQueueHold>;
  ctx: TaskQueueRenderContext;
  editable: boolean;
  onExpand: () => void;
  onPrioritize: (jobId: string) => void;
  onRemove: (jobId: string) => void;
}

function StageExpandOverlay({
  ctx,
  onExpand,
}: {
  ctx: TaskQueueRenderContext;
  onExpand: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="atq-stage-expand"
      aria-label={ctx.labels.expandStage}
      aria-expanded={false}
      aria-controls={ctx.stageId}
      onClick={onExpand}
      className={ATQ_CLS.stageOverlayBtn}
    />
  );
}

function TaskQueueStage(p: TaskQueueStageProps) {
  const { data, waitingCount, isOpen, hold, ctx, editable } = p;
  const stageHeight = computeStageHeight(data.jobs.length, isOpen);
  const transition = {
    duration: ctx.reducedMotion ? 0 : ATQ_STAGE_DURATION,
    ease: ATQ_STAGE_EASE,
  };

  return (
    <div className={ATQ_CLS.stageWrap}>
      <motion.ol
        id={ctx.stageId}
        aria-label={ctx.labels.taskListLabel}
        data-slot="atq-stage"
        initial={false}
        animate={{ height: stageHeight }}
        transition={transition}
        onMouseEnter={hold.onMouseEnter}
        onMouseLeave={hold.onMouseLeave}
        onFocus={hold.onFocus}
        onBlur={hold.onBlur}
        className={ATQ_CLS.stageList}
      >
        <AnimatePresence initial={false}>
          {data.jobs.map((job, index) => (
            <TaskQueueCard
              key={job.id}
              job={job}
              index={index}
              total={data.jobs.length}
              agent={data.agent}
              isOpen={isOpen}
              held={hold.held}
              editable={editable}
              ctx={ctx}
              onPrioritize={p.onPrioritize}
              onRemove={p.onRemove}
            />
          ))}
        </AnimatePresence>
      </motion.ol>
      {!isOpen && waitingCount > 0 ? <StageExpandOverlay ctx={ctx} onExpand={p.onExpand} /> : null}
    </div>
  );
}

interface AgentTaskQueueViewProps {
  data: AgentTaskQueueData;
  waitingCount: number;
  isOpen: boolean;
  setOpen: (next: boolean) => void;
  hold: ReturnType<typeof useTaskQueueHold>;
  ctx: TaskQueueRenderContext;
  onJobsChange?: (jobs: TaskQueueJob[]) => void;
}

function AgentTaskQueueView(p: AgentTaskQueueViewProps) {
  const { data, waitingCount, isOpen, setOpen, hold, ctx, onJobsChange } = p;
  const agentName = data.agent?.name ?? ctx.labels.defaultAgentName;
  const firstRatio = clampTaskProgress(data.jobs[0]?.progress);
  const working = !(firstRatio !== undefined && firstRatio >= 1) && !hold.held;

  const handleToggle = useCallback(() => setOpen(!isOpen), [isOpen, setOpen]);
  const handleExpand = useCallback(() => setOpen(true), [setOpen]);
  const handlePrioritize = useCallback(
    (jobId: string) => onJobsChange?.(prioritizeTaskJob(data.jobs, jobId)),
    [data.jobs, onJobsChange],
  );
  const handleRemove = useCallback(
    (jobId: string) => onJobsChange?.(removeTaskJob(data.jobs, jobId)),
    [data.jobs, onJobsChange],
  );

  return (
    <section aria-label={ctx.labels.queueRegionLabel(agentName)} className={ATQ_CLS.shell}>
      <TaskQueueHeader
        agent={data.agent}
        agentName={agentName}
        waitingCount={waitingCount}
        working={working}
        isOpen={isOpen}
        ctx={ctx}
        onToggleOpen={handleToggle}
      />
      <TaskQueueStage
        data={data}
        waitingCount={waitingCount}
        isOpen={isOpen}
        hold={hold}
        ctx={ctx}
        editable={Boolean(onJobsChange)}
        onExpand={handleExpand}
        onPrioritize={handlePrioritize}
        onRemove={handleRemove}
      />
      <TaskQueueFooter completedToday={data.completedToday ?? 0} held={hold.held} ctx={ctx} />
    </section>
  );
}

export function AgentTaskQueue<TSource = AgentTaskQueueData>(props: AgentTaskQueueProps<TSource>) {
  const model = useTaskQueueModel(props);

  return (
    <div
      data-slot="agent-task-queue"
      data-surface={model.surface}
      data-status={model.status}
      data-open={model.activeOpen ? "true" : "false"}
      data-held={model.hold.held ? "true" : "false"}
      aria-busy={model.status === "loading" || undefined}
      className={atqRootClass(props.className)}
      {...omitAgentTaskQueueProps(props as AgentTaskQueueProps<unknown>)}
    >
      <style>{AGENT_TASK_QUEUE_CSS}</style>
      <DataState
        status={model.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={3}
        className={atqStateWrapClass(model.surface)}
      >
        {model.resolved && model.resolved.jobs.length > 0 ? (
          <AgentTaskQueueView
            data={model.resolved}
            waitingCount={model.waitingCount}
            isOpen={model.activeOpen}
            setOpen={model.setOpen}
            hold={model.hold}
            ctx={model.ctx}
            onJobsChange={props.onJobsChange}
          />
        ) : null}
      </DataState>
    </div>
  );
}
