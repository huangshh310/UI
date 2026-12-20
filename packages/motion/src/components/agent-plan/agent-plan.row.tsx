import { cn } from "@matt-ui/utils";
import { GripVertical, X } from "lucide-react";
import { Reorder, useDragControls, useReducedMotion } from "motion/react";
import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { PlanStepBadge, StepErrorBox, StepTitleEditor } from "./agent-plan.art.js";
import { formatElapsedMs, stepStatusLabel } from "./agent-plan.model.js";
import { useElapsedClock } from "./agent-plan.state.js";
import type { AgentPlanLabels, PlanStep, PlanStepStatus } from "./agent-plan.types.js";
import { planStyles } from "./agent-plan.variants.js";

export interface PlanRowActions {
  onRename: (id: string, title: string) => void;
  onRemove: (id: string) => void;
  onMove: (from: number, to: number) => void;
  onFocusIndex: (index: number) => void;
  onStepRetry?: (id: string) => void;
}

interface PlanStepRowProps {
  step: PlanStep;
  index: number;
  total: number;
  isDraft: boolean;
  hintId: string;
  labels: AgentPlanLabels;
  formatDuration?: (ms: number) => string;
  registerRow: (id: string, el: HTMLElement | null) => void;
  actions: PlanRowActions;
}

interface StepRightSlotProps {
  step: PlanStep;
  isDraft: boolean;
  labels: AgentPlanLabels;
  formatDuration?: (ms: number) => string;
  onStartDrag: (event: React.PointerEvent) => void;
  onRemove: () => void;
}

function StepRightSlot({
  step,
  isDraft,
  labels,
  formatDuration,
  onStartDrag,
  onRemove,
}: StepRightSlotProps) {
  const status = step.status ?? "pending";
  const liveMs = useElapsedClock(!isDraft && status === "running");
  if (isDraft) {
    return (
      <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
        <span
          aria-hidden="true"
          onPointerDown={onStartDrag}
          className="inline-flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
        >
          <GripVertical className="size-3.5" />
        </span>
        <button
          type="button"
          aria-label={labels.removeStep(step.title)}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={planStyles.iconBtn}
        >
          <X className="size-3.5" />
        </button>
      </div>
    );
  }
  const formatLive = formatDuration ?? formatElapsedMs;
  const label = status === "running" ? formatLive(liveMs) : step.duration;
  if (!label) return null;
  return (
    <span
      className={cn(
        "pt-0.5 text-xs tabular-nums",
        status === "running" ? "font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      {label}
    </span>
  );
}

function StepMetaLine({ detail, tool }: { detail?: string; tool?: string }) {
  if (!detail && !tool) return null;
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {detail ? <span className="wrap-anywhere">{detail}</span> : null}
      {tool ? <code className={planStyles.tool}>{tool}</code> : null}
    </div>
  );
}

interface StepContentProps {
  step: PlanStep;
  isDraft: boolean;
  editing: boolean;
  labels: AgentPlanLabels;
  onStartEdit: () => void;
  onSaveEdit: (next: string) => void;
  onCancelEdit: () => void;
  onStepRetry?: (id: string) => void;
}

function StepContent({
  step,
  isDraft,
  editing,
  labels,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onStepRetry,
}: StepContentProps) {
  const status = step.status ?? "pending";
  return (
    <div className="min-w-0 pt-0.5">
      {editing ? (
        <StepTitleEditor
          title={step.title}
          labels={labels}
          onSave={onSaveEdit}
          onCancel={onCancelEdit}
        />
      ) : (
        <div
          onDoubleClick={isDraft ? onStartEdit : undefined}
          className="text-[13.5px] leading-snug font-semibold wrap-anywhere text-foreground"
        >
          {step.title}
          {!isDraft ? <span className="sr-only">（{stepStatusLabel(status, labels)}）</span> : null}
        </div>
      )}
      <StepMetaLine detail={step.detail} tool={step.tool} />
      {!isDraft && status === "failed" ? (
        <StepErrorBox step={step} labels={labels} onStepRetry={onStepRetry} />
      ) : null}
    </div>
  );
}

function StepRailGutter({
  index,
  status,
  isDraft,
  showRail,
}: {
  index: number;
  status: PlanStepStatus;
  isDraft: boolean;
  showRail: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center self-stretch">
      <PlanStepBadge index={index} status={status} isDraft={isDraft} />
      {showRail ? (
        <span
          aria-hidden="true"
          className={cn(
            "mt-1 -mb-3 min-h-4 w-[1.5px] flex-1 rounded-full transition-colors",
            !isDraft && status === "done" ? "bg-(--plan-blue)" : "bg-border",
          )}
        />
      ) : null}
    </div>
  );
}

function handleMoveKey(
  event: ReactKeyboardEvent<HTMLElement>,
  index: number,
  total: number,
  actions: PlanRowActions,
): boolean {
  const delta = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
  if (delta === 0) return false;
  event.preventDefault();
  const next = Math.max(0, Math.min(total - 1, index + delta));
  if (event.altKey) actions.onMove(index, next);
  else actions.onFocusIndex(next);
  return true;
}

function handleDraftKey(
  event: ReactKeyboardEvent<HTMLElement>,
  index: number,
  total: number,
  stepId: string,
  actions: PlanRowActions,
  startEdit: () => void,
) {
  if (handleMoveKey(event, index, total, actions)) return;
  if (event.key === "Enter") {
    event.preventDefault();
    startEdit();
  } else if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    actions.onRemove(stepId);
    actions.onFocusIndex(Math.min(index, total - 2));
  }
}

function useRowEditing(
  stepId: string,
  rowRef: React.RefObject<HTMLElement | null>,
  onRename: (id: string, title: string) => void,
) {
  const [editing, setEditing] = useState(false);
  const finish = (next?: string) => {
    if (next !== undefined) onRename(stepId, next);
    setEditing(false);
    rowRef.current?.focus();
  };
  return { editing, start: () => setEditing(true), save: finish, cancel: () => finish() };
}

function RowInner({
  p,
  status,
  edit,
  onStartDrag,
}: {
  p: PlanStepRowProps;
  status: PlanStepStatus;
  edit: ReturnType<typeof useRowEditing>;
  onStartDrag: (event: React.PointerEvent) => void;
}) {
  const { step, index, total, isDraft, labels, formatDuration, actions } = p;
  return (
    <>
      <StepRailGutter
        index={index}
        status={status}
        isDraft={isDraft}
        showRail={index < total - 1}
      />
      <StepContent
        step={step}
        isDraft={isDraft}
        editing={edit.editing}
        labels={labels}
        onStartEdit={edit.start}
        onSaveEdit={edit.save}
        onCancelEdit={edit.cancel}
        onStepRetry={actions.onStepRetry}
      />
      <StepRightSlot
        step={step}
        isDraft={isDraft}
        labels={labels}
        formatDuration={formatDuration}
        onStartDrag={onStartDrag}
        onRemove={() => actions.onRemove(step.id)}
      />
    </>
  );
}

export function PlanStepRow(p: PlanStepRowProps) {
  const { step, index, total, isDraft, hintId, registerRow, actions } = p;
  const [dragging, setDragging] = useState(false);
  const dragControls = useDragControls();
  const reduced = useReducedMotion();
  const rowRef = useRef<HTMLElement | null>(null);
  const edit = useRowEditing(step.id, rowRef, actions.onRename);
  const status = step.status ?? "pending";
  const spring = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 38 };

  return (
    <Reorder.Item
      ref={(el: HTMLElement | null) => {
        rowRef.current = el;
        registerRow(step.id, el);
      }}
      data-slot="agent-plan-row"
      value={step}
      dragListener={false}
      dragControls={dragControls}
      layout={reduced ? undefined : "position"}
      transition={spring}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      tabIndex={isDraft ? 0 : undefined}
      aria-current={!isDraft && status === "running" ? "step" : undefined}
      aria-describedby={isDraft ? hintId : undefined}
      onKeyDown={(e: ReactKeyboardEvent<HTMLElement>) => {
        if (!isDraft || edit.editing || e.target !== e.currentTarget) return;
        handleDraftKey(e, index, total, step.id, actions, edit.start);
      }}
      className={cn(
        planStyles.row,
        isDraft && planStyles.rowDraft,
        dragging && planStyles.rowDragging,
      )}
    >
      <RowInner p={p} status={status} edit={edit} onStartDrag={(e) => dragControls.start(e)} />
    </Reorder.Item>
  );
}
