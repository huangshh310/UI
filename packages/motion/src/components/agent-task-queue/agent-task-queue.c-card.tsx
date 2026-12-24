"use client";

import { cn } from "@matt-ui/utils";
import { ArrowUp, Clock, Wrench, X } from "lucide-react";
import { motion } from "motion/react";
import {
  clampTaskProgress,
  computeCardMotion,
  formatTaskDuration,
} from "./agent-task-queue.a-model.js";
import { TaskJobIcon, TaskQueuePixelMark } from "./agent-task-queue.b-parts.js";
import { TaskCardStatus } from "./agent-task-queue.b2-status.js";
import type {
  AgentTaskQueueLabels,
  TaskQueueAgent,
  TaskQueueCardMotion,
  TaskQueueJob,
  TaskQueueRenderContext,
} from "./agent-task-queue.types.js";
import {
  ATQ_CLS,
  ATQ_STAGE_DURATION,
  ATQ_STAGE_EASE,
  atqCardClass,
} from "./agent-task-queue.variants.js";

interface TaskCardActionsProps {
  index: number;
  jobId: string;
  labels: AgentTaskQueueLabels;
  onPrioritize: (jobId: string) => void;
  onRemove: (jobId: string) => void;
}

function TaskCardActions({ index, jobId, labels, onPrioritize, onRemove }: TaskCardActionsProps) {
  return (
    <div data-slot="atq-card-actions" className={ATQ_CLS.cardActions}>
      {index >= 2 ? (
        <button
          type="button"
          aria-label={labels.prioritize}
          title={labels.prioritize}
          data-slot="atq-prioritize-btn"
          onClick={() => onPrioritize(jobId)}
          className={ATQ_CLS.cardActionBtn}
        >
          <ArrowUp size={13} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
      <button
        type="button"
        aria-label={labels.remove}
        title={labels.remove}
        data-slot="atq-remove-btn"
        onClick={() => onRemove(jobId)}
        className={ATQ_CLS.cardRemoveBtn}
      >
        <X size={13} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}

interface TaskCardMetricsProps {
  job: TaskQueueJob;
  isActive: boolean;
  labels: AgentTaskQueueLabels;
}

function TaskCardMetrics({ job, isActive, labels }: TaskCardMetricsProps) {
  const durationText = formatTaskDuration(job, isActive);
  const toolCount =
    typeof job.toolCount === "number" && Number.isFinite(job.toolCount) ? job.toolCount : undefined;
  if (!durationText && toolCount === undefined) return null;

  return (
    <div data-slot="atq-card-metrics" className={ATQ_CLS.metricsGroup}>
      {durationText ? (
        <span className={ATQ_CLS.metricItem} aria-label={labels.durationAria(durationText)}>
          <Clock size={12} strokeWidth={1.8} aria-hidden="true" />
          <span>{durationText}</span>
        </span>
      ) : null}
      {durationText && toolCount !== undefined ? (
        <span aria-hidden="true" className={ATQ_CLS.metricDivider} />
      ) : null}
      {toolCount !== undefined ? (
        <span className={ATQ_CLS.metricItem} aria-label={labels.toolsAria(toolCount)}>
          <Wrench size={12} strokeWidth={1.8} aria-hidden="true" />
          <span>{toolCount}</span>
        </span>
      ) : null}
    </div>
  );
}

const buildCardTransitionProps = (
  spec: TaskQueueCardMotion,
  index: number,
  reducedMotion: boolean,
) => ({
  initial: reducedMotion ? (false as const) : { y: spec.y + 12, scale: 0.96, opacity: 0 },
  animate: { y: spec.y, scale: spec.scale, opacity: spec.opacity },
  exit: reducedMotion
    ? { opacity: 0 }
    : { y: index === 0 ? -18 : spec.y - 12, scale: 0.97, opacity: 0 },
  transition: { duration: reducedMotion ? 0 : ATQ_STAGE_DURATION, ease: ATQ_STAGE_EASE },
});

interface TaskCardContentProps {
  job: TaskQueueJob;
  index: number;
  agent?: TaskQueueAgent;
  held: boolean;
  showActions: boolean;
  hiddenInStack: boolean;
  ctx: TaskQueueRenderContext;
  onPrioritize: (jobId: string) => void;
  onRemove: (jobId: string) => void;
}

function TaskCardContent(props: TaskCardContentProps) {
  const { job, index, agent, held, showActions, hiddenInStack, ctx } = props;
  const ratio = clampTaskProgress(job.progress);
  const working = index === 0 && !(ratio !== undefined && ratio >= 1) && !held;

  return (
    <div
      data-slot="atq-card-inner"
      aria-hidden={hiddenInStack || undefined}
      className={cn(ATQ_CLS.cardInner, hiddenInStack ? "opacity-0" : "opacity-100")}
    >
      <div className={ATQ_CLS.cardTopRow}>
        {index === 0 ? (
          <TaskQueuePixelMark agent={agent} working={working} />
        ) : (
          <TaskJobIcon icon={job.icon} />
        )}
        <p className={ATQ_CLS.cardTitle}>{job.title}</p>
        {showActions ? (
          <TaskCardActions
            index={index}
            jobId={job.id}
            labels={ctx.labels}
            onPrioritize={props.onPrioritize}
            onRemove={props.onRemove}
          />
        ) : null}
      </div>
      <p className={ATQ_CLS.cardDesc}>{job.description}</p>
      <div className={ATQ_CLS.cardFooter}>
        <div className={ATQ_CLS.statusGroup}>
          <TaskCardStatus
            index={index}
            progress={job.progress}
            held={held}
            labels={ctx.labels}
            reducedMotion={ctx.reducedMotion}
          />
        </div>
        <TaskCardMetrics job={job} isActive={index === 0} labels={ctx.labels} />
      </div>
    </div>
  );
}

export interface TaskQueueCardProps {
  job: TaskQueueJob;
  index: number;
  total: number;
  agent?: TaskQueueAgent;
  isOpen: boolean;
  held: boolean;
  editable: boolean;
  ctx: TaskQueueRenderContext;
  onPrioritize: (jobId: string) => void;
  onRemove: (jobId: string) => void;
}

export function TaskQueueCard(props: TaskQueueCardProps) {
  const { job, index, total, isOpen, editable, ctx } = props;
  const spec = computeCardMotion(index, total, isOpen);
  const motionProps = buildCardTransitionProps(spec, index, ctx.reducedMotion);
  const showActions = isOpen && editable && index >= 1;

  return (
    <motion.li
      data-slot="atq-card"
      data-job-id={job.id}
      data-position={String(index)}
      data-hidden-stack={spec.hiddenInStack ? "true" : "false"}
      {...motionProps}
      style={{ zIndex: spec.zIndex }}
      className={cn(atqCardClass(ctx.surface), spec.opacity === 0 && "pointer-events-none")}
    >
      <TaskCardContent
        job={job}
        index={index}
        agent={props.agent}
        held={props.held}
        showActions={showActions}
        hiddenInStack={spec.hiddenInStack}
        ctx={ctx}
        onPrioritize={props.onPrioritize}
        onRemove={props.onRemove}
      />
    </motion.li>
  );
}
