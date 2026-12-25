"use client";

/**
 * ThinkingState：AI 思考状态与分步推理面板。支持 minimal 极简字形微光标签与 timeline 分步时间线两种形态，
 * 步骤数据由使用者提供（可经 adapter 转换），内置字形裁切扫光、计时标题、来源芯片与加载 / 空 / 错误状态。
 */
import { DataState, type resolveDataStatus } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useId, useRef } from "react";
import {
  useReducedMotionPref,
  useThinkingClock,
  useThinkingStateModel,
} from "./thinking-state.a-hooks.js";
import {
  PixelGridMark,
  ThinkingShimmerText,
  TimelineDoneRow,
  TimelineStepRow,
} from "./thinking-state.parts.js";
import type {
  ThinkingStateBaseProps,
  ThinkingStateLabels,
  ThinkingStateProps,
  ThinkingStateSurface,
  ThinkingStep,
} from "./thinking-state.types.js";
import { tsHeaderBtn, tsMinimalRoot, tsRoot } from "./thinking-state.variants.js";

function StateHeaderButton(props: {
  surface: ThinkingStateSurface;
  collapsed: boolean;
  finished: boolean;
  seconds: number;
  reduced: boolean;
  labels: ThinkingStateLabels;
  controlsId?: string;
  onToggle: () => void;
}) {
  const { surface, collapsed, finished, seconds, reduced, labels, controlsId, onToggle } = props;
  const Chevron = collapsed ? ChevronRight : ChevronDown;
  const headerText = finished ? labels.thought(seconds) : labels.thinking(seconds);
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      aria-controls={controlsId}
      onClick={onToggle}
      data-slot="thinking-state-header"
      className={tsHeaderBtn}
    >
      {surface === "clean" ? (
        <PixelGridMark active={!finished} reduced={reduced} />
      ) : (
        <Chevron size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      )}
      <ThinkingShimmerText
        text={headerText}
        active={!finished}
        reduced={reduced}
        tone={finished ? "strong" : "muted"}
        className="tabular-nums"
      />
      {surface === "clean" && (
        <Chevron
          size={13}
          aria-hidden="true"
          className={cn(
            "shrink-0 text-muted-foreground transition-opacity",
            collapsed ? "opacity-80" : "opacity-0 group-hover/ts:opacity-80",
          )}
        />
      )}
    </button>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeRootProps<TSource>(props: ThinkingStateProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    variant: _variant,
    label: _label,
    done: _done,
    showIndicator: _showIndicator,
    showElapsed: _showElapsed,
    stepMs: _stepMs,
    loop: _loop,
    collapseOnDone: _collapseOnDone,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    onDone: _onDone,
    surface: _surface,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface TimelineProps {
  listId: string;
  steps: readonly ThinkingStep[];
  finished: boolean;
  reduced: boolean;
  labels: ThinkingStateLabels;
}

const ThinkingTimeline = ({ listId, steps, finished, reduced, labels }: TimelineProps) => (
  <ol
    id={listId}
    aria-live="polite"
    data-slot="thinking-state-timeline"
    className="m-0 mt-2 list-none pl-1"
  >
    {steps.map((step, idx) => (
      <TimelineStepRow
        key={step.id}
        step={step}
        active={!finished && idx === steps.length - 1}
        hasNext={idx < steps.length - 1 || finished}
        reduced={reduced}
        labels={labels}
      />
    ))}
    {finished && <TimelineDoneRow label={labels.done} reduced={reduced} />}
  </ol>
);

function ThinkingStateBody({
  props,
  status,
  labels,
  listId,
  steps,
  finished,
  reduced,
}: {
  props: ThinkingStateBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  labels: ThinkingStateLabels;
  listId: string;
  steps: readonly ThinkingStep[];
  finished: boolean;
  reduced: boolean;
}) {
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
      <ThinkingTimeline
        listId={listId}
        steps={steps}
        finished={finished}
        reduced={reduced}
        labels={labels}
      />
    </DataState>
  );
}

function resolveMinimalText(
  props: ThinkingStateBaseProps,
  labels: ThinkingStateLabels,
  done: boolean,
  seconds: number,
) {
  if (props.label !== undefined) return props.label;
  if (props.showElapsed) return done ? labels.thought(seconds) : labels.thinking(seconds);
  return done ? labels.minimalDone : labels.minimal;
}

function MinimalThinkingLabel<TSource>({
  props,
  surface,
  labels,
  reduced,
}: {
  props: ThinkingStateProps<TSource>;
  surface: ThinkingStateSurface;
  labels: ThinkingStateLabels;
  reduced: boolean;
}) {
  const done = Boolean(props.done);
  const startedRef = useRef(0);
  const { seconds } = useThinkingClock(done || !props.showElapsed, startedRef);
  const text = resolveMinimalText(props, labels, done, seconds);
  return (
    <div
      {...nativeRootProps(props)}
      data-slot="thinking-state"
      data-variant="minimal"
      data-surface={surface}
      data-finished={done ? "true" : "false"}
      className={cn(tsMinimalRoot, props.className)}
    >
      <output aria-live="polite" className="inline-flex items-center gap-1.5">
        {props.showIndicator && <PixelGridMark active={!done} reduced={reduced} />}
        <ThinkingShimmerText
          text={text}
          active={!done}
          reduced={reduced}
          tone={done ? "strong" : "muted"}
          className={props.showElapsed ? "tabular-nums" : undefined}
        />
      </output>
    </div>
  );
}

export function ThinkingState<TSource = ThinkingStep[]>(props: ThinkingStateProps<TSource>) {
  const reduced = useReducedMotionPref();
  const listId = useId();
  const surface = props.surface ?? "clean";
  const m = useThinkingStateModel(props);

  if (props.variant === "minimal") {
    return (
      <MinimalThinkingLabel props={props} surface={surface} labels={m.labels} reduced={reduced} />
    );
  }

  return (
    <div
      {...nativeRootProps(props)}
      aria-busy={m.status === "loading" || undefined}
      data-slot="thinking-state"
      data-variant="timeline"
      data-surface={surface}
      data-status={m.status}
      data-finished={m.finished ? "true" : "false"}
      className={cn(tsRoot, props.className)}
    >
      <StateHeaderButton
        surface={surface}
        collapsed={!m.expanded}
        finished={m.finished}
        seconds={m.progress.seconds}
        reduced={reduced}
        labels={m.labels}
        controlsId={m.expanded && m.status === "success" ? listId : undefined}
        onToggle={() => m.setExpanded(!m.expanded)}
      />
      {m.expanded && (
        <ThinkingStateBody
          props={props}
          status={m.status}
          labels={m.labels}
          listId={listId}
          steps={m.steps.slice(0, m.progress.visibleCount)}
          finished={m.finished}
          reduced={reduced}
        />
      )}
    </div>
  );
}
