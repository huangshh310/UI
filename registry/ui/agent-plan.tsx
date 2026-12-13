// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, Clock, GripVertical, ListTodo, Play, Plus, RotateCw, X } from "lucide-react";
import { Reorder, motion, useDragControls, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export const planStyles = {
  shell:
    "@container relative box-border w-full max-w-[460px] rounded-2xl bg-card p-5 font-sans text-card-foreground shadow-sm ring-1 ring-border/75 [--plan-blue:oklch(from_var(--ui-info,var(--primary))_l_c_248)] @max-[340px]:p-3.5 [&_*]:box-border",
  meta: "flex items-center justify-between gap-2 text-xs text-muted-foreground",
  title: "m-0 mt-1.5 text-[15px] leading-snug font-semibold tracking-tight text-foreground",
  list: "m-0 mt-4 flex list-none flex-col p-0",
  row: "group relative grid grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-x-3 rounded-xl px-1.5 py-2 transition-colors outline-none @max-[340px]:gap-x-2",
  rowDraft:
    "hover:bg-muted/45 focus-visible:bg-muted/55 focus-visible:ring-2 focus-visible:ring-ring",
  rowDragging: "z-20 bg-card shadow-lg ring-1 ring-border",
  badgeBase:
    "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors",
  badgePending: "bg-muted text-muted-foreground",
  badgeDone: "bg-(--plan-blue) text-white",
  badgeFailed: "bg-destructive text-white",
  tool: "inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-muted-foreground",
  iconBtn:
    "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-opacity outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring",
  addInput:
    "h-7 min-w-0 flex-1 border-0 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-0",
  footer: "mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/65 pt-3",
  cancelBtn:
    "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent px-3 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
  runBtn:
    "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 bg-foreground px-3.5 text-xs font-medium text-background transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45",
  retryBtn:
    "mt-1.5 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-destructive/12 px-2.5 text-xs font-medium text-destructive transition-colors outline-none hover:bg-destructive/20 focus-visible:ring-2 focus-visible:ring-ring",
} as const;
export type PlanStepStatus = "pending" | "running" | "done" | "failed";
export type AgentPlanStatus = "draft" | "running" | "done";

export interface PlanStep {
  id: string;
  title: string;
  detail?: string;
  tool?: string;
  status?: PlanStepStatus;
  duration?: string;
  error?: string;
}

export interface AgentPlanProps extends Omit<ComponentProps<"section">, "onChange" | "title"> {
  steps?: readonly PlanStep[];
  defaultSteps?: readonly PlanStep[];
  status?: AgentPlanStatus;
  onChange?: (steps: PlanStep[]) => void;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
  onRetry?: (stepId: string) => void;
  title?: string;
  estimate?: string;
}
const SPOKES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

function PlanSpokeSpinner({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn("size-4 shrink-0 text-(--plan-blue)", !reduced && "animate-spin", className)}
      style={!reduced ? { animationDuration: "1.1s" } : undefined}
      aria-hidden="true"
      focusable="false"
    >
      {SPOKES.map((deg, idx) => (
        <line
          key={deg}
          x1="8"
          y1="2"
          x2="8"
          y2="4.6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity={0.2 + (idx / SPOKES.length) * 0.8}
          transform={`rotate(${deg} 8 8)`}
        />
      ))}
    </svg>
  );
}

function PlanStepBadge({
  index,
  status,
  isDraft,
}: {
  index: number;
  status: PlanStepStatus;
  isDraft: boolean;
}) {
  if (isDraft || status === "pending") {
    return (
      <span className={cn(planStyles.badgeBase, planStyles.badgePending)} aria-hidden="true">
        {index + 1}
      </span>
    );
  }
  if (status === "done") {
    return (
      <span className={cn(planStyles.badgeBase, planStyles.badgeDone)} aria-hidden="true">
        <Check className="size-3.5 stroke-[2.5]" />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className={cn(planStyles.badgeBase, planStyles.badgeFailed)} aria-hidden="true">
        <X className="size-3.5 stroke-[2.5]" />
      </span>
    );
  }
  return (
    <span
      className="relative z-10 flex size-6 shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      <PlanSpokeSpinner />
    </span>
  );
}

function StepTitleEditor({
  title,
  onSave,
  onCancel,
}: {
  title: string;
  onSave: (value: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);
  return (
    <input
      ref={inputRef}
      type="text"
      aria-label={`重命名步骤：${title}`}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => onSave(value)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          onSave(value);
        } else if (e.key === "Escape") {
          e.preventDefault();
          onCancel();
        }
      }}
      className="h-6 w-full rounded-md border-0 bg-muted/80 px-1.5 text-[13.5px] font-semibold text-foreground ring-1 ring-ring outline-none"
    />
  );
}

function StepErrorBox({ step, onRetry }: { step: PlanStep; onRetry?: (id: string) => void }) {
  return (
    <div className="mt-1.5">
      {step.error ? <p className="m-0 text-xs text-destructive">{step.error}</p> : null}
      {onRetry ? (
        <button type="button" onClick={() => onRetry(step.id)} className={planStyles.retryBtn}>
          <RotateCw className="size-3" aria-hidden="true" />
          <span>从此处重试</span>
        </button>
      ) : null}
    </div>
  );
}
const STEP_STATUS_TEXT: Record<PlanStepStatus, string> = {
  pending: "待执行",
  running: "运行中",
  done: "已完成",
  failed: "失败",
};

function moveStep(steps: readonly PlanStep[], from: number, to: number): PlanStep[] {
  if (from === to || from < 0 || to < 0 || from >= steps.length || to >= steps.length) {
    return [...steps];
  }
  const next = [...steps];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

function renameStep(steps: readonly PlanStep[], id: string, title: string): PlanStep[] {
  const trimmed = title.trim();
  if (!trimmed) return [...steps];
  return steps.map((s) => (s.id === id ? { ...s, title: trimmed } : s));
}

function removeStep(steps: readonly PlanStep[], id: string): PlanStep[] {
  return steps.filter((s) => s.id !== id);
}

function appendStep(steps: readonly PlanStep[], title: string, id: string): PlanStep[] {
  const trimmed = title.trim();
  if (!trimmed) return [...steps];
  return [...steps, { id, title: trimmed, status: "pending" }];
}

function formatElapsedMs(ms: number): string {
  const sec = Math.max(0, ms / 1000);
  if (sec < 10) return `${sec.toFixed(1)}s`;
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}m ${s}s`;
}

function formatTotalSeconds(ms: number): string {
  const sec = Math.max(0, Math.round(ms / 1000));
  if (sec < 60) return `${sec}s`;
  return `${Math.floor(sec / 60)}m ${sec % 60}s`;
}

function summarizePlan(steps: readonly PlanStep[], status: AgentPlanStatus) {
  let doneCount = 0;
  let runningIndex = -1;
  let failedIndex = -1;
  steps.forEach((step, idx) => {
    const st = step.status ?? "pending";
    if (st === "done") doneCount += 1;
    if (st === "running" && runningIndex === -1) runningIndex = idx;
    if (st === "failed" && failedIndex === -1) failedIndex = idx;
  });
  const activePos = runningIndex >= 0 ? runningIndex + 1 : Math.min(steps.length, doneCount + 1);
  return {
    total: steps.length,
    doneCount,
    runningIndex,
    failedIndex,
    activePos,
    isDraft: status === "draft",
  };
}
function PlanHeader({
  title,
  count,
  estimate,
  isDraft,
}: {
  title: string;
  count: number;
  estimate?: string;
  isDraft: boolean;
}) {
  return (
    <header>
      <div className={planStyles.meta}>
        <span className="inline-flex items-center gap-1.5">
          <ListTodo className="size-3.5" aria-hidden="true" />
          <span>计划 · {count} 个步骤</span>
        </span>
        {isDraft && estimate ? (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="size-3.5" aria-hidden="true" />
            <span>{estimate}</span>
          </span>
        ) : null}
      </div>
      <h2 className={planStyles.title}>{title}</h2>
    </header>
  );
}

function PlanAddRow({ isDraft, onAdd }: { isDraft: boolean; onAdd: (title: string) => boolean }) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  const submit = () => {
    if (!onAdd(value)) return;
    setValue("");
    inputRef.current?.focus();
  };

  return (
    <motion.div
      initial={false}
      animate={isDraft ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      inert={!isDraft || undefined}
      className="overflow-hidden"
    >
      <div className="mt-1 flex items-center gap-3 rounded-xl px-1.5 py-1.5 @max-[340px]:gap-2">
        <span
          className="flex size-6 shrink-0 items-center justify-center text-muted-foreground"
          aria-hidden="true"
        >
          <Plus className="size-3.5" />
        </span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          placeholder="添加步骤"
          aria-label="添加步骤"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          className={planStyles.addInput}
        />
      </div>
    </motion.div>
  );
}

function DraftFooter({
  steps,
  onRun,
  onCancel,
}: {
  steps: readonly PlanStep[];
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
}) {
  return (
    <footer className={planStyles.footer}>
      <span className="text-xs text-muted-foreground @max-[400px]:hidden">
        拖动排序 · 双击重命名
      </span>
      <div className="ml-auto flex items-center gap-1.5">
        {onCancel ? (
          <button type="button" onClick={onCancel} className={planStyles.cancelBtn}>
            取消
          </button>
        ) : null}
        {onRun ? (
          <button
            type="button"
            disabled={steps.length === 0}
            onClick={() => onRun([...steps])}
            className={planStyles.runBtn}
          >
            <span>运行计划</span>
            <Play className="size-3 fill-current" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </footer>
  );
}

function DoneFooter({
  steps,
  failedIndex,
  onRun,
}: {
  steps: readonly PlanStep[];
  failedIndex: number;
  onRun?: (steps: PlanStep[]) => void;
}) {
  return (
    <footer className={planStyles.footer}>
      {failedIndex >= 0 ? (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive">
          <span
            className={cn(planStyles.badgeBase, planStyles.badgeFailed, "size-4")}
            aria-hidden="true"
          >
            <X className="size-2.5 stroke-[2.5]" />
          </span>
          <span>第 {failedIndex + 1} 步失败</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <span
            className={cn(planStyles.badgeBase, planStyles.badgeDone, "size-4")}
            aria-hidden="true"
          >
            <Check className="size-2.5 stroke-[2.5]" />
          </span>
          <span>已完成 · 共 {steps.length} 步</span>
        </span>
      )}
      {onRun ? (
        <button
          type="button"
          onClick={() => onRun([...steps])}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-muted px-2.5 text-xs font-medium text-foreground transition-colors outline-none hover:bg-muted/80 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCw className="size-3" aria-hidden="true" />
          <span>重新运行</span>
        </button>
      ) : null}
    </footer>
  );
}

function PlanFooter({
  status,
  steps,
  activePos,
  failedIndex,
  onRun,
  onCancel,
}: {
  status: AgentPlanStatus;
  steps: readonly PlanStep[];
  activePos: number;
  failedIndex: number;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
}) {
  const totalMs = useElapsedClock(status === "running");
  if (status === "draft") return <DraftFooter steps={steps} onRun={onRun} onCancel={onCancel} />;
  if (status === "done")
    return <DoneFooter steps={steps} failedIndex={failedIndex} onRun={onRun} />;
  return (
    <footer className={planStyles.footer}>
      <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        <PlanSpokeSpinner className="size-3.5" />
        <span>
          运行中 · 第 {activePos} / {steps.length} 步
        </span>
      </span>
      <span className="text-xs tabular-nums text-muted-foreground">
        {formatTotalSeconds(totalMs)}
      </span>
    </footer>
  );
}
interface PlanRowActions {
  onRename: (id: string, title: string) => void;
  onRemove: (id: string) => void;
  onMove: (from: number, to: number) => void;
  onFocusIndex: (index: number) => void;
  onRetry?: (id: string) => void;
}

interface PlanStepRowProps {
  step: PlanStep;
  index: number;
  total: number;
  isDraft: boolean;
  hintId: string;
  registerRow: (id: string, el: HTMLElement | null) => void;
  actions: PlanRowActions;
}

function StepRightSlot({
  step,
  isDraft,
  onStartDrag,
  onRemove,
}: {
  step: PlanStep;
  isDraft: boolean;
  onStartDrag: (event: React.PointerEvent) => void;
  onRemove: () => void;
}) {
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
          aria-label={`删除步骤：${step.title}`}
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
  const label = status === "running" ? formatElapsedMs(liveMs) : step.duration;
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

function StepContent({
  step,
  isDraft,
  editing,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onRetry,
}: {
  step: PlanStep;
  isDraft: boolean;
  editing: boolean;
  onStartEdit: () => void;
  onSaveEdit: (next: string) => void;
  onCancelEdit: () => void;
  onRetry?: (id: string) => void;
}) {
  const status = step.status ?? "pending";
  return (
    <div className="min-w-0 pt-0.5">
      {editing ? (
        <StepTitleEditor title={step.title} onSave={onSaveEdit} onCancel={onCancelEdit} />
      ) : (
        <div
          onDoubleClick={isDraft ? onStartEdit : undefined}
          className="text-[13.5px] leading-snug font-semibold wrap-anywhere text-foreground"
        >
          {step.title}
          {!isDraft ? <span className="sr-only">（{STEP_STATUS_TEXT[status]}）</span> : null}
        </div>
      )}
      <StepMetaLine detail={step.detail} tool={step.tool} />
      {!isDraft && status === "failed" ? <StepErrorBox step={step} onRetry={onRetry} /> : null}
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
  const { step, index, total, isDraft, actions } = p;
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
        onStartEdit={edit.start}
        onSaveEdit={edit.save}
        onCancelEdit={edit.cancel}
        onRetry={actions.onRetry}
      />
      <StepRightSlot
        step={step}
        isDraft={isDraft}
        onStartDrag={onStartDrag}
        onRemove={() => actions.onRemove(step.id)}
      />
    </>
  );
}

function PlanStepRow(p: PlanStepRowProps) {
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
function useElapsedClock(active: boolean): number {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!active) return;
    const startedAt = Date.now();
    const id = window.setInterval(() => setElapsed(Date.now() - startedAt), 100);
    return () => window.clearInterval(id);
  }, [active]);
  return active ? elapsed : 0;
}

function usePlanState(props: AgentPlanProps) {
  const [innerSteps, setInnerSteps] = useState<PlanStep[]>(() => [...(props.defaultSteps ?? [])]);
  const [announcement, setAnnouncement] = useState("");
  const counterRef = useRef(1);
  const controlled = props.steps !== undefined;
  const steps: readonly PlanStep[] = controlled ? props.steps! : innerSteps;

  const commit = (next: PlanStep[], message?: string) => {
    if (!controlled) setInnerSteps(next);
    props.onChange?.(next);
    if (message) setAnnouncement(message);
  };

  const add = (title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return false;
    const id = `step-${Date.now()}-${counterRef.current++}`;
    commit(appendStep(steps, trimmed, id), `已添加步骤「${trimmed}」`);
    return true;
  };

  const rename = (id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    commit(renameStep(steps, id, trimmed), `已重命名为「${trimmed}」`);
  };

  const remove = (id: string) => {
    const found = steps.find((s) => s.id === id);
    commit(removeStep(steps, id), found ? `已删除步骤「${found.title}」` : undefined);
  };

  const move = (from: number, to: number) => {
    const target = steps[from];
    if (!target || from === to || to < 0 || to >= steps.length) return;
    commit(
      moveStep(steps, from, to),
      `已将「${target.title}」移至第 ${to + 1} / ${steps.length} 位`,
    );
  };

  const reorder = (next: PlanStep[]) => {
    if (!controlled) setInnerSteps(next);
    props.onChange?.(next);
  };

  return { steps, announcement, setAnnouncement, add, rename, remove, move, reorder };
}

function detectTransition(
  steps: readonly PlanStep[],
  prev: Map<string, string>,
  announce: (msg: string) => void,
) {
  for (const step of steps) {
    const cur = step.status ?? "pending";
    const before = prev.get(step.id);
    if (!before || before === cur) continue;
    if (cur === "done") announce(`已完成「${step.title}」`);
    else if (cur === "failed") announce(`步骤「${step.title}」执行失败`);
  }
}

function useStatusAnnouncements(
  steps: readonly PlanStep[],
  status: AgentPlanStatus,
  announce: (msg: string) => void,
) {
  const prevRef = useRef<Map<string, string>>(new Map());
  useEffect(() => {
    if (status !== "draft") detectTransition(steps, prevRef.current, announce);
    const nextMap = new Map<string, string>();
    for (const step of steps) nextMap.set(step.id, step.status ?? "pending");
    prevRef.current = nextMap;
  }, [steps, status, announce]);
}
function usePlanRows(state: ReturnType<typeof usePlanState>, onRetry?: (id: string) => void) {
  const rowRefs = useRef<Map<string, HTMLElement>>(new Map());
  const registerRow = (id: string, el: HTMLElement | null) => {
    if (el) rowRefs.current.set(id, el);
    else rowRefs.current.delete(id);
  };
  const actions: PlanRowActions = {
    onRename: state.rename,
    onRemove: state.remove,
    onMove: (from, to) => {
      const movedId = state.steps[from]?.id;
      state.move(from, to);
      if (movedId) requestAnimationFrame(() => rowRefs.current.get(movedId)?.focus());
    },
    onFocusIndex: (idx) => {
      const target = state.steps[idx];
      if (target) rowRefs.current.get(target.id)?.focus();
    },
    onRetry,
  };
  return { registerRow, actions };
}

function PlanStepList({
  title,
  state,
  isDraft,
  hintId,
  onRetry,
}: {
  title: string;
  state: ReturnType<typeof usePlanState>;
  isDraft: boolean;
  hintId: string;
  onRetry?: (id: string) => void;
}) {
  const { registerRow, actions } = usePlanRows(state, onRetry);
  return (
    <Reorder.Group
      axis="y"
      values={[...state.steps]}
      onReorder={isDraft ? state.reorder : () => {}}
      aria-label={title}
      className={planStyles.list}
    >
      {state.steps.map((step, index) => (
        <PlanStepRow
          key={step.id}
          step={step}
          index={index}
          total={state.steps.length}
          isDraft={isDraft}
          hintId={hintId}
          registerRow={registerRow}
          actions={actions}
        />
      ))}
    </Reorder.Group>
  );
}

function splitPlanProps(props: AgentPlanProps) {
  const {
    steps: _s,
    defaultSteps: _d,
    status = "draft",
    onChange: _oc,
    onRun,
    onCancel,
    onRetry,
    title = "执行计划",
    estimate,
    className,
    ...rest
  } = props;
  return { status, onRun, onCancel, onRetry, title, estimate, className, rest };
}

export function AgentPlan(props: AgentPlanProps) {
  const { status, onRun, onCancel, onRetry, title, estimate, className, rest } =
    splitPlanProps(props);
  const instanceId = useId();
  const hintId = useId();
  const state = usePlanState(props);
  useStatusAnnouncements(state.steps, status, state.setAnnouncement);
  const summary = summarizePlan(state.steps, status);

  return (
    <section
      data-slot="agent-plan"
      aria-label={`${title} ${instanceId}`}
      className={cn(planStyles.shell, className)}
      {...rest}
    >
      <PlanHeader
        title={title}
        count={summary.total}
        estimate={estimate}
        isDraft={summary.isDraft}
      />
      <p id={hintId} className="sr-only">
        按 Enter 重命名，按 Alt 加方向键移动顺序，按 Delete 删除步骤。
      </p>
      <PlanStepList
        title={title}
        state={state}
        isDraft={summary.isDraft}
        hintId={hintId}
        onRetry={onRetry}
      />
      <PlanAddRow isDraft={summary.isDraft} onAdd={state.add} />
      <PlanFooter
        status={status}
        steps={state.steps}
        activePos={summary.activePos}
        failedIndex={summary.failedIndex}
        onRun={onRun}
        onCancel={onCancel}
      />
      <output aria-live="polite" className="sr-only">
        {state.announcement}
      </output>
    </section>
  );
}
