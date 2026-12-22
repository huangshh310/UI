"use client";

/**
 * AgentTasksScreen 右侧任务过程抽屉：展示迄今发生的步骤记录与已生成产物列表。
 */
import { ArrowUpRight, FileText, X } from "lucide-react";
import { useEffect, useId } from "react";
import {
  clampTaskProgress,
  formatTasksNumber,
  getTaskStatusLabel,
} from "./agent-tasks-screen.a-model.js";
import { TasksProgressRing } from "./agent-tasks-screen.c-list.js";
import type {
  AgentTaskArtifact,
  AgentTaskItem,
  AgentTasksScreenLabels,
  AgentTaskStepRecord,
} from "./agent-tasks-screen.types.js";
import {
  agentTasksStatusBadgeVariants,
  agentTasksStepDotVariants,
  tasksArtifactRowClass,
  tasksScrollAreaClass,
  tasksSecondaryButtonClass,
} from "./agent-tasks-screen.variants.js";

export interface TasksProcessDrawerProps {
  task: AgentTaskItem;
  projectName: string;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onOpenArtifact: (artifact: AgentTaskArtifact, task: AgentTaskItem) => void;
  onClose: () => void;
}

const TasksDrawerHeader = ({
  headingId,
  task,
  projectName,
  labels,
  onClose,
}: {
  headingId: string;
  task: AgentTaskItem;
  projectName: string;
  labels: AgentTasksScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex shrink-0 items-start justify-between gap-2 border-b border-border px-4 py-3.5">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground">{labels.drawerTitle}</span>
        <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {projectName}
        </span>
      </div>
      <h2 id={headingId} className="m-0 mt-1 text-sm font-semibold text-foreground">
        {task.title}
      </h2>
      {task.helperNote && (
        <p className="mt-0.5 mb-0 text-[11px] text-muted-foreground">{task.helperNote}</p>
      )}
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerLabel}
      onClick={onClose}
      className={tasksSecondaryButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const TasksDrawerStepsSection = ({
  steps,
  labels,
}: {
  steps: readonly AgentTaskStepRecord[];
  labels: AgentTasksScreenLabels;
}) => (
  <section className="flex flex-col gap-2">
    <h3 className="m-0 text-xs font-semibold text-foreground">{labels.drawerStepsHeading}</h3>
    {steps.length === 0 ? (
      <p className="m-0 rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">
        {labels.drawerEmptySteps}
      </p>
    ) : (
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {steps.map((step) => (
          <li
            key={step.id}
            data-slot="agent-tasks-step-item"
            className="flex items-start gap-2.5 rounded-xl border border-border bg-background p-3"
          >
            <span
              className={agentTasksStepDotVariants({ status: step.status })}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">{step.title}</span>
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {step.timestampLabel}
                </span>
              </div>
              <p className="mt-0.5 mb-0 text-xs leading-relaxed text-muted-foreground">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    )}
  </section>
);

const TasksArtifactButton = ({
  artifact,
  openLabel,
  onClick,
}: {
  artifact: AgentTaskArtifact;
  openLabel: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    data-slot="agent-tasks-artifact-btn"
    data-artifact-id={artifact.id}
    onClick={onClick}
    className={tasksArtifactRowClass}
  >
    <span className="flex min-w-0 items-start gap-2.5">
      <FileText className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-xs font-semibold text-foreground">{artifact.title}</span>
        <span className="text-[11px] text-muted-foreground">
          {artifact.kindLabel}
          {artifact.sizeLabel ? ` · ${artifact.sizeLabel}` : ""} · {artifact.updatedAtLabel}
        </span>
        {artifact.summary && (
          <span className="line-clamp-2 text-[11px] text-muted-foreground">{artifact.summary}</span>
        )}
      </span>
    </span>
    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-info">
      {openLabel}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </span>
  </button>
);

const TasksDrawerArtifactsSection = ({
  task,
  labels,
  onOpenArtifact,
}: {
  task: AgentTaskItem;
  labels: AgentTasksScreenLabels;
  onOpenArtifact: (artifact: AgentTaskArtifact, task: AgentTaskItem) => void;
}) => (
  <section className="flex flex-col gap-2">
    <h3 className="m-0 text-xs font-semibold text-foreground">{labels.drawerArtifactsHeading}</h3>
    {task.artifacts.length === 0 ? (
      <p className="m-0 rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">
        {labels.drawerEmptyArtifacts}
      </p>
    ) : (
      <div className="flex flex-col gap-2">
        {task.artifacts.map((artifact) => (
          <TasksArtifactButton
            key={artifact.id}
            artifact={artifact}
            openLabel={labels.openArtifactAction}
            onClick={() => onOpenArtifact(artifact, task)}
          />
        ))}
      </div>
    )}
  </section>
);

const TasksDrawerBody = ({
  task,
  labels,
  formatValue,
  onOpenArtifact,
}: Omit<TasksProcessDrawerProps, "projectName" | "onClose">) => {
  const percentText = formatTasksNumber(clampTaskProgress(task.progressPercent), formatValue);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={tasksScrollAreaClass}
    >
      <div className="flex flex-col gap-4 p-4">
        <section className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
          <TasksProgressRing
            percent={task.progressPercent}
            status={task.status}
            ariaLabel={labels.progressAriaLabel(percentText)}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {labels.drawerProgressLabel}
              </span>
              <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                {percentText}%
              </span>
              <span className={agentTasksStatusBadgeVariants({ status: task.status })}>
                {getTaskStatusLabel(task.status, labels)}
              </span>
            </div>
            <p className="mt-1 mb-0 text-xs leading-relaxed text-muted-foreground">
              {task.statusSummary}
            </p>
          </div>
        </section>
        <TasksDrawerStepsSection steps={task.steps} labels={labels} />
        <TasksDrawerArtifactsSection task={task} labels={labels} onOpenArtifact={onOpenArtifact} />
      </div>
    </div>
  );
};

export const TasksProcessDrawer = (props: TasksProcessDrawerProps) => {
  const headingId = useId();
  const { onClose } = props;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex justify-end bg-foreground/20">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="flex-1 cursor-default appearance-none border-0 bg-transparent p-0"
      />
      <dialog
        open
        aria-labelledby={headingId}
        data-slot="agent-tasks-drawer"
        className="static m-0 box-border flex h-full w-full max-w-[420px] flex-col border-0 border-l border-border bg-card p-0 text-foreground shadow-xl"
      >
        <TasksDrawerHeader
          headingId={headingId}
          task={props.task}
          projectName={props.projectName}
          labels={props.labels}
          onClose={onClose}
        />
        <TasksDrawerBody
          task={props.task}
          labels={props.labels}
          formatValue={props.formatValue}
          onOpenArtifact={props.onOpenArtifact}
        />
      </dialog>
    </div>
  );
};
