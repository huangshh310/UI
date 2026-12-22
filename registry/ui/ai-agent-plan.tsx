// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { AlertCircle, Check, Loader2, Minus, Play, RefreshCw, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const PLAN_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const PLAN_SHELL_CLASS: Record<AiAgentPlanVariant, string> = {
  card: "rounded-2xl border border-solid border-border/85 bg-card shadow-sm",
  timeline: "border-0 bg-transparent",
  compact: "rounded-2xl border border-solid border-border/85 bg-card shadow-xs",
};

export const PLAN_HEADER_PADDING: Record<AiAgentPlanVariant, string> = {
  card: "px-5 pt-4 pb-3.5",
  timeline: "pb-3",
  compact: "px-4 pt-3.5 pb-2.5",
};

export const PLAN_FOOTER_PADDING: Record<AiAgentPlanVariant, string> = {
  card: "px-5 py-3.5",
  timeline: "mt-3 pt-3",
  compact: "px-4 py-3",
};

export const PLAN_RESET_BTN = `inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/85 bg-card px-3.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 ${PLAN_FOCUS_RING}`;

export const PLAN_ADVANCE_BTN = `inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-foreground bg-foreground px-3.5 font-sans text-xs font-medium text-background shadow-xs transition-opacity hover:opacity-90 active:scale-[0.98] ${PLAN_FOCUS_RING}`;

export const PLAN_ROW_TONE: Record<AiPlanStepStatus, string> = {
  completed: "hover:bg-muted/40",
  running: "bg-secondary/65 hover:bg-secondary/85",
  pending: "hover:bg-muted/40",
  failed: "bg-destructive/[0.04] hover:bg-destructive/[0.06]",
  skipped: "opacity-75 hover:bg-muted/30",
};

export const PLAN_GLYPH_TONE: Record<AiPlanStepStatus, string> = {
  completed: "border border-solid border-success/25 bg-success/10 text-success",
  running: "border border-solid border-foreground/20 bg-foreground/8 text-foreground",
  pending: "border border-solid border-border bg-card text-muted-foreground",
  failed: "border border-solid border-destructive/35 bg-destructive/10 text-destructive",
  skipped: "border border-solid border-border/70 bg-muted/60 text-muted-foreground",
};
export type AiPlanStepStatus = "completed" | "running" | "pending" | "failed" | "skipped";
export type AiAgentPlanVariant = "card" | "timeline" | "compact";

export interface AiPlanStep {
  id: string;
  title: string;
  detail?: string;
  tool?: string;
  duration?: string | number;
  status: AiPlanStepStatus;
}

export type AiAgentPlanData = readonly AiPlanStep[];

export interface AiAgentPlanLabels extends DataStateLabels {
  defaultTitle: string;
  progressSummary: (done: number, total: number, pct: number) => string;
  progressAriaLabel: string;
  footerRunning: string;
  footerFinished: string;
  advance: string;
  reset: string;
  refresh: string;
}

export interface AiAgentPlanBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  variant?: AiAgentPlanVariant;
  selectedStepId?: string;
  defaultSelectedStepId?: string;
  onSelectedStepIdChange?: (id: string) => void;
  onStepSelect?: (step: AiPlanStep) => void;
  onStepAdvance?: (completedCount: number, totalCount: number) => void;
  onReset?: () => void;
  onRefresh?: () => void;
  formatValue?: (ms: number) => string;
  labels?: Partial<AiAgentPlanLabels>;
}

export type AiAgentPlanProps<TSource = AiAgentPlanData> = AiAgentPlanBaseProps &
  DataSourceProps<AiAgentPlanData, TSource>;
const PlanProgressBar = ({
  label,
  pct,
  finished,
  reduced,
}: {
  label: string;
  pct: number;
  finished: boolean;
  reduced: boolean | null;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    role="progressbar"
    aria-label={label}
    aria-valuenow={pct}
    aria-valuemin={0}
    aria-valuemax={100}
    className="h-0.5 w-full overflow-hidden rounded-full bg-muted"
  >
    <motion.div
      initial={false}
      animate={{ width: `${pct}%` }}
      transition={{ duration: reduced ? 0 : 0.3, ease: "easeOut" }}
      className={cn(
        "h-full rounded-full transition-colors",
        finished ? "bg-success" : "bg-foreground",
      )}
    />
  </div>
);

const PlanHeaderActions = ({
  showProgress,
  summary,
  finished,
  refreshLabel,
  refreshing,
  onRefresh,
}: {
  showProgress: boolean;
  summary: string;
  finished: boolean;
  refreshLabel: string;
  refreshing: boolean;
  onRefresh?: () => void;
}) => (
  <div className="flex shrink-0 items-center gap-2">
    {showProgress && (
      <span
        className={cn(
          "font-mono text-[11px] font-medium tabular-nums",
          finished ? "text-success" : "text-muted-foreground",
        )}
      >
        {summary}
      </span>
    )}
    {onRefresh && (
      <button
        type="button"
        aria-label={refreshLabel}
        disabled={refreshing}
        onClick={onRefresh}
        className={cn(
          "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-solid border-border/80 bg-background p-0 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50",
          PLAN_FOCUS_RING,
        )}
      >
        <RefreshCw aria-hidden="true" className={cn("size-3", refreshing && "animate-spin")} />
      </button>
    )}
  </div>
);

interface PlanHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  variant: AiAgentPlanVariant;
  showProgress: boolean;
  refreshing: boolean;
  done: number;
  total: number;
  pct: number;
  finished: boolean;
  reduced: boolean | null;
  labels: AiAgentPlanLabels;
  onRefresh?: () => void;
}

const PlanHeader = (p: PlanHeaderProps) => (
  <div
    data-slot="ai-agent-plan-header"
    className={cn("flex flex-col gap-2.5", PLAN_HEADER_PADDING[p.variant])}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-[13px] font-medium tracking-tight text-foreground">
          {p.title}
        </span>
        {p.subtitle && (
          <span className="truncate font-mono text-[11px] text-muted-foreground">{p.subtitle}</span>
        )}
      </div>
      <PlanHeaderActions
        showProgress={p.showProgress}
        summary={p.labels.progressSummary(p.done, p.total, p.pct)}
        finished={p.finished}
        refreshLabel={p.labels.refresh}
        refreshing={p.refreshing}
        onRefresh={p.onRefresh}
      />
    </div>
    {p.showProgress && (
      <PlanProgressBar
        label={typeof p.title === "string" ? p.title : p.labels.progressAriaLabel}
        pct={p.pct}
        finished={p.finished}
        reduced={p.reduced}
      />
    )}
  </div>
);

interface PlanFooterProps {
  variant: AiAgentPlanVariant;
  finished: boolean;
  labels: AiAgentPlanLabels;
  onReset?: () => void;
  onAdvance?: () => void;
}

const PlanFooter = ({ variant, finished, labels, onReset, onAdvance }: PlanFooterProps) => {
  const showReset = finished && Boolean(onReset);
  const showAdvance = !finished && Boolean(onAdvance);
  if (!showReset && !showAdvance) return null;
  return (
    <div
      data-slot="ai-agent-plan-footer"
      className={cn(
        "flex items-center justify-between gap-3 border-t border-solid border-border/75",
        PLAN_FOOTER_PADDING[variant],
      )}
    >
      <span className="text-xs text-muted-foreground">
        {finished ? labels.footerFinished : labels.footerRunning}
      </span>
      {showReset && (
        <button type="button" onClick={onReset} className={PLAN_RESET_BTN}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          <span>{labels.reset}</span>
        </button>
      )}
      {showAdvance && (
        <button type="button" onClick={onAdvance} className={PLAN_ADVANCE_BTN}>
          <Play aria-hidden="true" className="size-3.5" />
          <span>{labels.advance}</span>
        </button>
      )}
    </div>
  );
};
const DEFAULT_AI_AGENT_PLAN_LABELS: AiAgentPlanLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无执行计划步骤",
  defaultTitle: "智能体执行计划",
  progressSummary: (done, total, pct) => `${done} / ${total} 步 · ${pct}%`,
  progressAriaLabel: "任务执行进度",
  footerRunning: "实时追踪工具调用与状态跃迁",
  footerFinished: "所有步骤已验收完成",
  advance: "推进下一步",
  reset: "重置计划",
  refresh: "刷新计划",
};

function formatPlanDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}
const StepGlyph = ({ status, reduced }: { status: AiPlanStepStatus; reduced: boolean | null }) => {
  const iconMap: Record<AiPlanStepStatus, ReactNode> = {
    completed: <Check aria-hidden="true" className="size-3 stroke-[2.25]" />,
    running: (
      <Loader2 aria-hidden="true" className="size-3 animate-spin motion-reduce:animate-none" />
    ),
    pending: <span aria-hidden="true" className="size-1.5 rounded-full bg-border" />,
    failed: <AlertCircle aria-hidden="true" className="size-3" />,
    skipped: <Minus aria-hidden="true" className="size-3" />,
  };
  return (
    <motion.span
      key={status}
      initial={reduced ? false : { scale: 0.88, opacity: 0.7 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.16, ease: "easeOut" }}
      className={cn(
        "relative z-10 mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors",
        PLAN_GLYPH_TONE[status],
      )}
    >
      {iconMap[status]}
    </motion.span>
  );
};

const StepMetaTags = ({
  tool,
  duration,
  formatValue,
}: {
  tool?: string;
  duration?: string | number;
  formatValue: (ms: number) => string;
}) => {
  const durationText = typeof duration === "number" ? formatValue(duration) : duration;
  return (
    <div className="flex shrink-0 items-center gap-2 pt-0.5">
      {tool && (
        <span className="rounded-md bg-muted/65 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
          {tool}
        </span>
      )}
      {durationText && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {durationText}
        </span>
      )}
    </div>
  );
};

const stepTitleClass = (status: AiPlanStepStatus) =>
  cn(
    "truncate text-[13px] leading-snug tracking-tight",
    status === "running" ? "font-medium text-foreground" : "font-normal",
    status === "pending" || status === "skipped" ? "text-muted-foreground" : "text-foreground",
    status === "skipped" && "line-through",
  );

interface StepRowBodyProps {
  step: AiPlanStep;
  compact: boolean;
  selectable: boolean;
  selected: boolean;
  formatValue: (ms: number) => string;
  onSelect?: (step: AiPlanStep) => void;
}

const StepRowBody = ({
  step,
  compact,
  selectable,
  selected,
  formatValue,
  onSelect,
}: StepRowBodyProps) => {
  const inner = (
    <>
      <div className="flex min-w-0 flex-col gap-0.5 pt-0.5 text-left">
        <span className={stepTitleClass(step.status)}>{step.title}</span>
        {step.detail && !compact && (
          <span className="text-xs leading-relaxed text-muted-foreground">{step.detail}</span>
        )}
      </div>
      <StepMetaTags tool={step.tool} duration={step.duration} formatValue={formatValue} />
    </>
  );
  if (!selectable) {
    return <div className="flex min-w-0 flex-1 items-start justify-between gap-3">{inner}</div>;
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect?.(step)}
      className={cn(
        "flex min-w-0 flex-1 cursor-pointer items-start justify-between gap-3 rounded-lg border-0 bg-transparent p-0 font-sans",
        PLAN_FOCUS_RING,
      )}
    >
      {inner}
    </button>
  );
};

const TimelineStepItem = ({
  step,
  isLast,
  reduced,
  selectable,
  selected,
  formatValue,
  onSelect,
}: StepRowBodyProps & { isLast: boolean; reduced: boolean | null }) => (
  <li
    data-slot="ai-agent-plan-step"
    data-status={step.status}
    data-selected={selected || undefined}
    className="flex gap-3"
  >
    <div className="flex w-5 shrink-0 flex-col items-center">
      <StepGlyph status={step.status} reduced={reduced} />
      {!isLast && <span aria-hidden="true" className="my-1 w-px flex-1 bg-border/80" />}
    </div>
    <div className={cn("min-w-0 flex-1", !isLast && "pb-3.5")}>
      <StepRowBody
        step={step}
        compact={false}
        selectable={selectable}
        selected={selected}
        formatValue={formatValue}
        onSelect={onSelect}
      />
    </div>
  </li>
);

const ListStepItem = ({
  step,
  compact,
  reduced,
  selectable,
  selected,
  formatValue,
  onSelect,
}: StepRowBodyProps & { reduced: boolean | null }) => (
  <li
    data-slot="ai-agent-plan-step"
    data-status={step.status}
    data-selected={selected || undefined}
    className={cn(
      "flex items-start gap-2.5 transition-colors duration-(--ui-duration-fast)",
      compact ? "px-3.5 py-2" : "px-4 py-2.5",
      PLAN_ROW_TONE[step.status],
      selected && "bg-secondary/80",
    )}
  >
    <StepGlyph status={step.status} reduced={reduced} />
    <StepRowBody
      step={step}
      compact={compact}
      selectable={selectable}
      selected={selected}
      formatValue={formatValue}
      onSelect={onSelect}
    />
  </li>
);

interface PlanStepListProps {
  steps: readonly AiPlanStep[];
  variant: AiAgentPlanVariant;
  reduced: boolean | null;
  selectedStepId?: string;
  selectable: boolean;
  formatValue: (ms: number) => string;
  onSelect?: (step: AiPlanStep) => void;
}

const PlanStepList = (p: PlanStepListProps) => {
  if (p.variant === "timeline") {
    return (
      <ol data-slot="ai-agent-plan-list" className="m-0 flex list-none flex-col p-0 pt-1">
        {p.steps.map((step, idx) => (
          <TimelineStepItem
            key={step.id}
            step={step}
            isLast={idx === p.steps.length - 1}
            compact={false}
            reduced={p.reduced}
            selectable={p.selectable}
            selected={p.selectedStepId === step.id}
            formatValue={p.formatValue}
            onSelect={p.onSelect}
          />
        ))}
      </ol>
    );
  }
  return (
    <ol
      data-slot="ai-agent-plan-list"
      className="m-0 flex list-none flex-col divide-y divide-border/70 border-t border-solid border-border/70 p-0"
    >
      {p.steps.map((step) => (
        <ListStepItem
          key={step.id}
          step={step}
          compact={p.variant === "compact"}
          reduced={p.reduced}
          selectable={p.selectable}
          selected={p.selectedStepId === step.id}
          formatValue={p.formatValue}
          onSelect={p.onSelect}
        />
      ))}
    </ol>
  );
};
function nativeDivProps<TSource>(props: AiAgentPlanProps<TSource>) {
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
    subtitle: _subtitle,
    variant: _variant,
    selectedStepId: _selectedStepId,
    defaultSelectedStepId: _defaultSelectedStepId,
    onSelectedStepIdChange: _onSelectedStepIdChange,
    onStepSelect: _onStepSelect,
    onStepAdvance: _onStepAdvance,
    onReset: _onReset,
    onRefresh: _onRefresh,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePlanSelection(props: AiAgentPlanBaseProps) {
  const [innerSelected, setInnerSelected] = useState<string | undefined>(
    props.defaultSelectedStepId,
  );
  const selectedStepId = props.selectedStepId ?? innerSelected;
  const selectable = Boolean(
    props.onStepSelect ||
    props.onSelectedStepIdChange ||
    props.selectedStepId !== undefined ||
    props.defaultSelectedStepId !== undefined,
  );
  const handleSelect = (step: AiPlanStep) => {
    if (props.selectedStepId === undefined) setInnerSelected(step.id);
    props.onSelectedStepIdChange?.(step.id);
    props.onStepSelect?.(step);
  };
  return { selectedStepId, selectable, handleSelect };
}

function summarizePlan(steps: readonly AiPlanStep[]) {
  const done = steps.filter((s) => s.status === "completed").length;
  const pct = Math.round((done / Math.max(1, steps.length)) * 100);
  const finished = steps.length > 0 && done === steps.length;
  return { done, pct, finished };
}

interface PlanBodyProps {
  props: AiAgentPlanBaseProps;
  steps: readonly AiPlanStep[];
  dataStatus: ReturnType<typeof resolveDataStatus>;
  variant: NonNullable<AiAgentPlanBaseProps["variant"]>;
  reduced: boolean | null;
  selection: ReturnType<typeof usePlanSelection>;
  labels: typeof DEFAULT_AI_AGENT_PLAN_LABELS;
  summary: ReturnType<typeof summarizePlan>;
}

const PlanBody = ({
  props,
  steps,
  dataStatus,
  variant,
  reduced,
  selection,
  labels,
  summary,
}: PlanBodyProps) => (
  <DataState
    status={dataStatus}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={3}
  >
    <PlanStepList
      steps={steps}
      variant={variant}
      reduced={reduced}
      selectedStepId={selection.selectedStepId}
      selectable={selection.selectable}
      formatValue={props.formatValue ?? formatPlanDuration}
      onSelect={selection.handleSelect}
    />
    <PlanFooter
      variant={variant}
      finished={summary.finished}
      labels={labels}
      onReset={props.onReset}
      onAdvance={
        props.onStepAdvance ? () => props.onStepAdvance?.(summary.done, steps.length) : undefined
      }
    />
  </DataState>
);

export function AiAgentPlan<TSource = AiAgentPlanData>(props: AiAgentPlanProps<TSource>) {
  const variant = props.variant ?? "card";
  const reduced = useReducedMotion();
  const steps = useAdaptedData(props) ?? [];
  const dataStatus = resolveDataStatus(props.status, steps.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_AGENT_PLAN_LABELS, ...props.labels }),
    [props.labels],
  );
  const selection = usePlanSelection(props);
  const summary = summarizePlan(steps);
  const rootClass = cn(
    "flex w-full flex-col overflow-hidden text-card-foreground",
    PLAN_SHELL_CLASS[variant],
    props.className,
  );

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={dataStatus === "loading" || undefined}
      data-slot="ai-agent-plan"
      data-variant={variant}
      data-status={dataStatus}
      className={rootClass}
    >
      <PlanHeader
        title={props.title ?? labels.defaultTitle}
        subtitle={props.subtitle}
        variant={variant}
        showProgress={dataStatus === "success"}
        refreshing={dataStatus === "loading"}
        total={steps.length}
        reduced={reduced}
        labels={labels}
        onRefresh={props.onRefresh}
        {...summary}
      />
      <PlanBody
        props={props}
        steps={steps}
        dataStatus={dataStatus}
        variant={variant}
        reduced={reduced}
        selection={selection}
        labels={labels}
        summary={summary}
      />
    </div>
  );
}
