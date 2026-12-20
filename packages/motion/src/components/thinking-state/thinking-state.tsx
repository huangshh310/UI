"use client";

/**
 * ThinkingState：AI 思考过程面板。思考步骤由使用者提供（data，可经 adapter 转换），组件负责逐条展开动画、
 * 计时标题、来源芯片、时间线展开状态（受控 / 非受控）与加载 / 空 / 错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_THINKING_STATE_LABELS } from "./thinking-state.model.js";
import { PixelGridMark, TimelineDoneRow, TimelineStepRow } from "./thinking-state.parts.js";
import type {
  ThinkingStateBaseProps,
  ThinkingStateLabels,
  ThinkingStateProps,
  ThinkingStateSurface,
  ThinkingStep,
} from "./thinking-state.types.js";
import { tsHeaderBtn, tsRoot } from "./thinking-state.variants.js";

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeMotion,
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const elapsedSince = (started: number) => Math.max(1, Math.round((Date.now() - started) / 1000));

/** 思考计时：未完成时每 500ms 刷新一次秒数 */
function useThinkingClock(finished: boolean, startedRef: { current: number }) {
  const [seconds, setSeconds] = useState(1);
  useEffect(() => {
    if (finished) return;
    if (startedRef.current === 0) startedRef.current = Date.now();
    const timer = window.setInterval(() => setSeconds(elapsedSince(startedRef.current)), 500);
    return () => window.clearInterval(timer);
  }, [finished, startedRef]);
  return { seconds, setSeconds };
}

/**
 * 步骤逐条出现。回调经 ref 读取最新值，避免计时器每次渲染被重置；
 * 新步骤追加到已完成的时间线时继续逐条展开。
 */
function useStepProgression(
  total: number,
  stepMs: number,
  loop: boolean,
  onFinish: (s: number) => void,
) {
  const instant = stepMs <= 0;
  const [visibleCount, setVisibleCount] = useState(instant ? total : Math.min(1, total));
  const [completedTotal, setCompletedTotal] = useState(instant || total === 0 ? total : -1);
  const startedRef = useRef(0);
  const finished = instant || total === 0 || (completedTotal >= total && visibleCount >= total);
  const { seconds, setSeconds } = useThinkingClock(finished, startedRef);
  const finishRef = useRef(onFinish);
  useEffect(() => {
    finishRef.current = onFinish;
  });

  useEffect(() => {
    if (instant || total === 0) return;
    if (finished) {
      if (!loop) return;
      const restart = window.setTimeout(() => {
        startedRef.current = Date.now();
        setSeconds(1);
        setVisibleCount(1);
        setCompletedTotal(-1);
      }, 2800);
      return () => window.clearTimeout(restart);
    }
    const timer = window.setTimeout(
      () => {
        if (visibleCount < total) return setVisibleCount((c) => c + 1);
        const elapsed = elapsedSince(startedRef.current);
        setSeconds(elapsed);
        setCompletedTotal(total);
        finishRef.current(elapsed);
      },
      Math.max(120, stepMs),
    );
    return () => window.clearTimeout(timer);
  }, [visibleCount, finished, total, stepMs, loop, instant, setSeconds]);

  return { visibleCount: instant ? total : Math.min(visibleCount, total), finished, seconds };
}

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
      <span className="tabular-nums">
        {finished ? labels.thought(seconds) : labels.thinking(seconds)}
      </span>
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
function nativeDivProps<TSource>(props: ThinkingStateProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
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

/** 时间线展开状态的受控 / 非受控合一 */
function useExpanded(props: ThinkingStateBaseProps) {
  const [inner, setInner] = useState(props.defaultExpanded ?? true);
  const expanded = props.expanded ?? inner;
  const setExpanded = (next: boolean) => {
    if (props.expanded === undefined) setInner(next);
    props.onExpandedChange?.(next);
  };
  return { expanded, setExpanded };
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

function useThinkingStateModel<TSource>(props: ThinkingStateProps<TSource>) {
  const steps = useAdaptedData(props) ?? [];
  const status = resolveDataStatus(props.status, steps.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_THINKING_STATE_LABELS, ...props.labels }),
    [props.labels],
  );
  const { expanded, setExpanded } = useExpanded(props);
  const progress = useStepProgression(
    status === "success" ? steps.length : 0,
    props.stepMs ?? 1300,
    props.loop ?? false,
    (seconds) => {
      props.onDone?.(seconds);
      if (props.collapseOnDone) setExpanded(false);
    },
  );
  const finished = status === "loading" ? false : progress.finished;
  return { steps, status, labels, expanded, setExpanded, progress, finished };
}

export function ThinkingState<TSource = ThinkingStep[]>(props: ThinkingStateProps<TSource>) {
  const reduced = useReducedMotionPref();
  const listId = useId();
  const surface = props.surface ?? "clean";
  const m = useThinkingStateModel(props);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={m.status === "loading" || undefined}
      data-slot="thinking-state"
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
