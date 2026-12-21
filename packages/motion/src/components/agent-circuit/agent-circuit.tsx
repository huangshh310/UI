"use client";

/**
 * AgentCircuit：以工程电路原理图呈现 AI 智能体的工具调用全链路。
 * 数据由使用者提供（data，可经 adapter 转换），播放推进仅在离散步骤切换点更新状态，
 * 脉冲传导、斜纹流动与耗时块展开全部在图形与合成层驱动。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatCircuitDuration, formatClockTime } from "./agent-circuit.geometry.js";
import {
  buildCircuitSchedule,
  DEFAULT_AGENT_CIRCUIT_LABELS,
  evaluateCircuitState,
  type CircuitCallBlock,
  type ComputedCircuitState,
} from "./agent-circuit.model.js";
import { AgentChipPanel, type CircuitViewContext } from "./agent-circuit.chip.js";
import { ToolCardStack } from "./agent-circuit.parts.js";
import { CircuitGridBackdrop, CircuitWires } from "./agent-circuit.svg.js";
import type {
  AgentCircuitBaseProps,
  AgentCircuitData,
  AgentCircuitProps,
} from "./agent-circuit.types.js";
import { acircRoot, acircStage } from "./agent-circuit.variants.js";

function nativeArticleProps<TSource>(props: AgentCircuitProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    from: _from,
    autoplay: _autoplay,
    at: _at,
    surface: _surface,
    selectedStepId: _selectedStepId,
    defaultSelectedStepId: _defaultSelectedStepId,
    onStepSelect: _onStepSelect,
    formatDuration: _formatDuration,
    formatStartTime: _formatStartTime,
    labels: _labels,
    onFinish: _onFinish,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useCircuitPlayback({
  data,
  from,
  autoplay,
  at,
  enabled,
}: {
  data: AgentCircuitData | undefined;
  from: number;
  autoplay: boolean;
  at: number | undefined;
  enabled: boolean;
}): number | null {
  const schedule = useMemo(
    () => (data ? buildCircuitSchedule(data.steps, from) : null),
    [data, from],
  );
  const runKey = schedule
    ? `${data?.agent ?? ""}:${from}:${schedule.totalDurationMs}:${schedule.scheduled.length}`
    : "";
  const [cursor, setCursor] = useState<{ key: string; ms: number }>({ key: runKey, ms: 0 });

  useEffect(() => {
    if (!enabled || !schedule || typeof at === "number" || !autoplay) return;
    if (schedule.checkpoints.length === 0) return;

    const timers = schedule.checkpoints.map((cp) =>
      window.setTimeout(() => setCursor({ key: runKey, ms: cp }), cp),
    );
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [enabled, schedule, runKey, at, autoplay]);

  if (typeof at === "number") return at;
  if (!autoplay) return null;
  return cursor.key === runKey ? cursor.ms : 0;
}

function useCircuitView(props: AgentCircuitBaseProps): CircuitViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CIRCUIT_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    formatDuration: props.formatDuration ?? formatCircuitDuration,
    formatStartTime: props.formatStartTime ?? formatClockTime,
    reducedMotion,
  };
}

function useStepSelection(props: AgentCircuitBaseProps) {
  const [uncontrolledId, setUncontrolledId] = useState<string | null>(
    props.defaultSelectedStepId ?? null,
  );
  const selectedStepId = props.selectedStepId !== undefined ? props.selectedStepId : uncontrolledId;
  const onStepSelect = props.onStepSelect;

  const handleSelect = useCallback(
    (block: CircuitCallBlock) => {
      const nextId = selectedStepId === block.stepId ? null : block.stepId;
      if (props.selectedStepId === undefined) setUncontrolledId(nextId);
      onStepSelect?.(nextId ? block.step : null, nextId ? block.stepIndex : -1);
    },
    [selectedStepId, props.selectedStepId, onStepSelect],
  );

  return { selectedStepId, handleSelect };
}

function useFinishEffect(
  state: ComputedCircuitState | null,
  onFinish?: (stopped: boolean) => void,
) {
  const finishedKeyRef = useRef<string | null>(null);
  const runKey = state ? `${state.totalSteps}:${state.totalDurationMs}:${state.phase}` : null;

  useEffect(() => {
    if (!state || !onFinish) return;
    if (state.phase !== "done" && state.phase !== "stopped") {
      finishedKeyRef.current = null;
      return;
    }
    if (finishedKeyRef.current === runKey) return;
    finishedKeyRef.current = runKey;
    onFinish(state.phase === "stopped");
  }, [state, runKey, onFinish]);
}

function CircuitStage({
  data,
  state,
  view,
  selectedStepId,
  hoveredStepId,
  onHoverStep,
  onSelectStep,
  onRetry,
}: {
  data: AgentCircuitData;
  state: ComputedCircuitState;
  view: CircuitViewContext;
  selectedStepId: string | null;
  hoveredStepId: string | null;
  onHoverStep: (id: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
  onRetry?: () => void;
}) {
  const activeStep = state.activeStep;
  const activeDurationMs = activeStep
    ? Math.max(260, activeStep.callEnd - activeStep.callStart)
    : 480;

  return (
    <div className={acircStage}>
      <AgentChipPanel data={data} state={state} view={view} onRetry={onRetry} />
      <CircuitWires
        tools={state.tools}
        activeDurationMs={activeDurationMs}
        activeFail={Boolean(activeStep?.step.fail)}
        reducedMotion={view.reducedMotion}
      />
      <ToolCardStack
        tools={state.tools}
        hoveredStepId={hoveredStepId}
        selectedStepId={selectedStepId}
        view={view}
        onHoverStep={onHoverStep}
        onSelectStep={onSelectStep}
      />
    </div>
  );
}

function CircuitBody({
  props,
  status,
  data,
  state,
  view,
  selectedStepId,
  hoveredStepId,
  onHoverStep,
  onSelectStep,
}: {
  props: AgentCircuitBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  data: AgentCircuitData | undefined;
  state: ComputedCircuitState | null;
  view: CircuitViewContext;
  selectedStepId: string | null;
  hoveredStepId: string | null;
  onHoverStep: (id: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  return (
    <div className="relative z-10">
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        {state && data && (
          <CircuitStage
            data={data}
            state={state}
            view={view}
            selectedStepId={selectedStepId}
            hoveredStepId={hoveredStepId}
            onHoverStep={onHoverStep}
            onSelectStep={onSelectStep}
            onRetry={props.onRetry}
          />
        )}
      </DataState>
    </div>
  );
}

export function AgentCircuit<TSource = AgentCircuitData>(props: AgentCircuitProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.tools.length === 0);
  const view = useCircuitView(props);
  const from = props.from ?? 0;
  const autoplay = props.autoplay ?? true;
  const playbackMs = useCircuitPlayback({
    data,
    from,
    autoplay,
    at: props.at,
    enabled: status === "success",
  });
  const state = useMemo(
    () => (status === "success" && data ? evaluateCircuitState(data, from, playbackMs) : null),
    [status, data, from, playbackMs],
  );
  useFinishEffect(state, props.onFinish);

  const [hoveredStepId, setHoveredStepId] = useState<string | null>(null);
  const { selectedStepId, handleSelect } = useStepSelection(props);

  return (
    <article
      aria-label={view.labels.title}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-circuit"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-phase={state?.phase}
      className={cn(acircRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <CircuitGridBackdrop />
      <CircuitBody
        props={props}
        status={status}
        data={data}
        state={state}
        view={view}
        selectedStepId={selectedStepId}
        hoveredStepId={hoveredStepId}
        onHoverStep={setHoveredStepId}
        onSelectStep={handleSelect}
      />
    </article>
  );
}
