"use client";

/**
 * AiReasoning：AI 深度思考与思维链（Chain-of-Thought）推理组件。
 * 支持五种无框流式变体（collapsible / tools / ticker / timer / sources）以及经典 card / ghost / inline 变体。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useCallback, useId, useMemo, type ReactNode } from "react";
import {
  useElapsedTimerStream,
  useReasoningExpanded,
  useReasoningStream,
  useToolTimelineStream,
} from "./ai-reasoning.a-hooks.js";
import { AiReasoningCollapsibleView } from "./ai-reasoning.c-stream.js";
import { AiReasoningToolsView } from "./ai-reasoning.d-tools.js";
import {
  AiReasoningSourcesView,
  AiReasoningTickerView,
  AiReasoningTimerView,
} from "./ai-reasoning.e-variants.js";
import { ReasoningBody, ReasoningHeader } from "./ai-reasoning.f-timeline.js";
import type {
  AiReasoningBaseProps,
  AiReasoningLabels,
  AiReasoningPhase,
  AiReasoningProps,
  AiReasoningStep,
  AiReasoningVariant,
} from "./ai-reasoning.types.js";
import { DEFAULT_AI_REASONING_LABELS, REASONING_SHELL_CLASS } from "./ai-reasoning.variants.js";

function buildMeta(duration: string | undefined, count: number, labels: AiReasoningLabels) {
  return [duration, count > 0 ? labels.stepCount(count) : undefined].filter(Boolean).join(" · ");
}

function renderFallback(
  props: AiReasoningBaseProps,
  status: DataStatus,
  labels: AiReasoningLabels,
) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={3}
    >
      {null}
    </DataState>
  );
}

interface ModeCtx {
  props: AiReasoningBaseProps;
  steps: readonly AiReasoningStep[];
  status: DataStatus;
  variant: AiReasoningVariant;
  labels: AiReasoningLabels;
  regionId: string;
  reduced: boolean;
}

function wrapRoot(c: ModeCtx, phase: AiReasoningPhase, children: ReactNode) {
  return (
    <div
      data-slot="ai-reasoning"
      data-variant={c.variant}
      data-phase={phase}
      data-status={c.status}
      aria-busy={c.status === "loading" || phase === "thinking" || undefined}
      className={cn(REASONING_SHELL_CLASS[c.variant], c.props.className)}
      style={c.props.style}
    >
      {children}
    </div>
  );
}

type StreamKind = "collapsible" | "ticker" | "sources";

function renderStreamKindView(
  c: ModeCtx & { kind: StreamKind },
  stream: { visibleCount: number; effectivePhase: AiReasoningPhase; measuredSeconds: number },
  expanded: boolean,
  onToggle: () => void,
) {
  const shared = {
    phase: stream.effectivePhase,
    title: c.props.title,
    duration: c.props.duration,
    measuredSeconds: stream.measuredSeconds,
    expanded,
    regionId: c.regionId,
    reduced: c.reduced,
    labels: c.labels,
    onToggle,
  };
  if (c.kind === "collapsible") {
    return (
      <AiReasoningCollapsibleView
        {...shared}
        steps={c.steps.slice(0, stream.visibleCount)}
        maxHeight={c.props.maxHeight ?? 180}
      />
    );
  }
  if (c.kind === "ticker") {
    return <AiReasoningTickerView {...shared} steps={c.steps} visibleCount={stream.visibleCount} />;
  }
  return <AiReasoningSourcesView {...shared} steps={c.steps} visibleCount={stream.visibleCount} />;
}

function StreamStepMode(c: ModeCtx & { kind: StreamKind }) {
  const autoPlay = c.props.stepMs !== undefined || Boolean(c.props.delays?.length);
  const defaultOpen = c.kind === "collapsible" && autoPlay;
  const { expanded, setExpanded } = useReasoningExpanded(c.props, defaultOpen);
  const onAutoCollapse = useCallback(() => setExpanded(false), [setExpanded]);
  const stream = useReasoningStream({
    total: c.status === "success" ? c.steps.length : 0,
    autoPlay: autoPlay && c.status === "success",
    stepMs: c.props.stepMs,
    delays: c.props.delays,
    phase: c.props.phase,
    collapseOnDone: c.props.collapseOnDone ?? defaultOpen,
    onDone: c.props.onDone,
    onAutoCollapse,
  });
  const body =
    c.status !== "success"
      ? renderFallback(c.props, c.status, c.labels)
      : renderStreamKindView(c, stream, expanded, () => setExpanded(!expanded));
  return wrapRoot(c, stream.effectivePhase, body);
}

function ToolsMode(c: ModeCtx) {
  const hasDurations = c.steps.some((step) => step.durationMs !== undefined);
  const autoPlay = c.props.stepMs !== undefined || Boolean(c.props.delays?.length) || hasDurations;
  const { expanded, setExpanded } = useReasoningExpanded(c.props, autoPlay);
  const onAutoCollapse = useCallback(() => setExpanded(false), [setExpanded]);
  const stream = useToolTimelineStream({
    steps: c.steps,
    autoPlay: autoPlay && c.status === "success",
    stepMs: c.props.stepMs,
    delays: c.props.delays,
    phase: c.props.phase,
    collapseOnDone: c.props.collapseOnDone ?? autoPlay,
    onDone: c.props.onDone,
    onAutoCollapse,
  });

  if (c.status !== "success") {
    return wrapRoot(c, stream.effectivePhase, renderFallback(c.props, c.status, c.labels));
  }
  return wrapRoot(
    c,
    stream.effectivePhase,
    <AiReasoningToolsView
      steps={c.steps}
      visibleCount={stream.visibleCount}
      activeIndex={stream.activeIndex}
      liveMs={stream.liveMs}
      phase={stream.effectivePhase}
      title={c.props.title}
      duration={c.props.duration}
      measuredSeconds={stream.measuredSeconds}
      expanded={expanded}
      regionId={c.regionId}
      reduced={c.reduced}
      labels={c.labels}
      onToggle={() => setExpanded(!expanded)}
    />,
  );
}

function TimerMode(c: ModeCtx) {
  const autoPlay = c.props.stepMs !== undefined || Boolean(c.props.delays?.length);
  const { expanded, setExpanded } = useReasoningExpanded(c.props, false);
  const stream = useElapsedTimerStream({
    total: c.status === "success" ? c.steps.length : 0,
    autoPlay: autoPlay && c.status === "success",
    stepMs: c.props.stepMs,
    delays: c.props.delays,
    phase: c.props.phase,
    onDone: c.props.onDone,
  });

  if (c.status !== "success") {
    return wrapRoot(c, stream.effectivePhase, renderFallback(c.props, c.status, c.labels));
  }
  return wrapRoot(
    c,
    stream.effectivePhase,
    <AiReasoningTimerView
      steps={c.steps}
      elapsedSeconds={stream.elapsedSeconds}
      phase={stream.effectivePhase}
      title={c.props.title}
      duration={c.props.duration}
      measuredSeconds={stream.measuredSeconds}
      expanded={expanded}
      regionId={c.regionId}
      reduced={c.reduced}
      labels={c.labels}
      onToggle={() => setExpanded(!expanded)}
    />,
  );
}

function ClassicTimelineMode(c: ModeCtx) {
  const phase = c.props.phase ?? "completed";
  const { expanded, setExpanded } = useReasoningExpanded(c.props, true);
  const heading = c.props.title ?? (phase === "thinking" ? c.labels.thinking : c.labels.completed);
  const meta = buildMeta(c.props.duration, c.status === "success" ? c.steps.length : 0, c.labels);

  return wrapRoot(
    c,
    phase,
    <>
      <ReasoningHeader
        phase={phase}
        variant={c.variant}
        heading={heading}
        meta={meta}
        tokens={c.props.tokens}
        expanded={expanded}
        regionId={c.regionId}
        preview={c.status === "success" ? c.steps[c.steps.length - 1]?.title : undefined}
        reduced={c.reduced}
        onToggle={() => setExpanded(!expanded)}
      />
      <ReasoningBody
        props={c.props}
        status={c.status}
        settled={c.steps}
        phase={phase}
        variant={c.variant}
        regionId={c.regionId}
        expanded={expanded}
        reduced={c.reduced}
        labels={c.labels}
      />
    </>,
  );
}

export function AiReasoning<TSource = AiReasoningStep[]>(props: AiReasoningProps<TSource>) {
  const variant: AiReasoningVariant = props.variant ?? "card";
  const reduced = Boolean(useReducedMotion());
  const regionId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_REASONING_LABELS, ...props.labels }),
    [props.labels],
  );
  const settled = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !settled || settled.length === 0);
  const ctx: ModeCtx = { props, steps: settled ?? [], status, variant, labels, regionId, reduced };

  if (variant === "stream" || variant === "collapsible") {
    return <StreamStepMode {...ctx} kind="collapsible" />;
  }
  if (variant === "tools") return <ToolsMode {...ctx} />;
  if (variant === "ticker") return <StreamStepMode {...ctx} kind="ticker" />;
  if (variant === "timer") return <TimerMode {...ctx} />;
  if (variant === "sources") return <StreamStepMode {...ctx} kind="sources" />;
  return <ClassicTimelineMode {...ctx} />;
}
