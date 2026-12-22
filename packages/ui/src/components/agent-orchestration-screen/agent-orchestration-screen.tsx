"use client";

/**
 * AgentOrchestrationScreen：多智能体树状编排画布与追踪工作台。
 * 包含顶部运行摘要与暂停/恢复控制、中央交互式树状画布（SVG 曲线连线与任务流动方向）、
 * 右侧智能体检查器（子任务清单、上下文占用与成本统计）与底部按时间排序的调用轨迹清单。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  computeOrchestrationSummary,
  DEFAULT_AGENT_ORCHESTRATION_LABELS,
  isAgentOrchestrationDataEmpty,
  layoutOrchestrationAgents,
  resolveOrchestrationEdges,
  stripAgentOrchestrationProps,
  useOrchestrationControlledState,
} from "./agent-orchestration-screen.a-model.js";
import { OrchestrationHeaderBar } from "./agent-orchestration-screen.b-header.js";
import { OrchestrationCanvasPane } from "./agent-orchestration-screen.c-canvas.js";
import { OrchestrationInspectorPane } from "./agent-orchestration-screen.d-inspector.js";
import { OrchestrationTracesPane } from "./agent-orchestration-screen.e-traces.js";
import type {
  AgentOrchestrationData,
  AgentOrchestrationRunState,
  AgentOrchestrationScreenProps,
  AgentOrchestrationTrace,
} from "./agent-orchestration-screen.types.js";
import { agentOrchestrationRootVariants } from "./agent-orchestration-screen.variants.js";

const EMPTY_ORCHESTRATION_DATA: AgentOrchestrationData = {
  title: "",
  runState: "running",
  agents: [],
  traces: [],
};

const useAgentOrchestrationState = <TSource,>(props: AgentOrchestrationScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentOrchestrationData, TSource>(props);
  const model = adapted ?? EMPTY_ORCHESTRATION_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_ORCHESTRATION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [paused, setPaused] = useOrchestrationControlledState(
    props.paused,
    props.defaultPaused ?? model.runState === "paused",
    props.onToggleRun,
  );
  const [selectedAgentId, setSelectedAgentId] = useOrchestrationControlledState(
    props.selectedAgentId,
    props.defaultSelectedAgentId ?? model.agents[0]?.id ?? "",
    props.onSelectAgent,
  );
  const [selectedTraceId, setSelectedTraceId] = useOrchestrationControlledState(
    props.selectedTraceId,
    props.defaultSelectedTraceId ?? "",
  );
  const positioned = useMemo(() => layoutOrchestrationAgents(model.agents), [model.agents]);
  const edges = useMemo(
    () => resolveOrchestrationEdges(model.agents, model.edges),
    [model.agents, model.edges],
  );
  const summary = useMemo(() => computeOrchestrationSummary(model.agents), [model.agents]);
  const effectiveRunState: AgentOrchestrationRunState = paused
    ? "paused"
    : model.runState === "paused"
      ? "running"
      : model.runState;

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentOrchestrationDataEmpty(adapted)),
    paused,
    setPaused,
    effectiveRunState,
    selectedAgentId,
    setSelectedAgentId,
    selectedTraceId,
    setSelectedTraceId,
    positioned,
    edges,
    summary,
  };
};

const OrchestrationMainGrid = ({
  uid,
  state,
  formatValue,
  onSelectTrace,
}: {
  uid: string;
  state: ReturnType<typeof useAgentOrchestrationState>;
  formatValue?: (value: number) => string;
  onSelectTrace: (trace: AgentOrchestrationTrace) => void;
}) => {
  const selectedAgent =
    state.model.agents.find((item) => item.id === state.selectedAgentId) ?? state.model.agents[0];
  const selectedTrace = state.model.traces.find((item) => item.id === state.selectedTraceId);
  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 @[900px]:grid-cols-[minmax(0,1fr)_312px]">
      <div className="flex min-h-0 flex-col">
        <OrchestrationCanvasPane
          regionLabel={`${state.labels.canvasRegionLabel} (${uid})`}
          positioned={state.positioned}
          edges={state.edges}
          selectedAgentId={selectedAgent?.id ?? ""}
          paused={state.paused}
          labels={state.labels}
          formatValue={formatValue}
          onSelectAgent={state.setSelectedAgentId}
        />
        <OrchestrationTracesPane
          regionLabel={`${state.labels.tracesRegionLabel} (${uid})`}
          traces={state.model.traces}
          selectedTraceId={state.selectedTraceId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectTrace={onSelectTrace}
        />
      </div>
      <OrchestrationInspectorPane
        regionLabel={`${state.labels.inspectorRegionLabel} (${uid})`}
        agent={selectedAgent}
        selectedTrace={selectedTrace}
        labels={state.labels}
        formatValue={formatValue}
      />
    </div>
  );
};

const OrchestrationWorkspace = ({
  uid,
  state,
  formatValue,
  onSelectTrace,
}: {
  uid: string;
  state: ReturnType<typeof useAgentOrchestrationState>;
  formatValue?: (value: number) => string;
  onSelectTrace?: (trace: AgentOrchestrationTrace) => void;
}) => {
  const handleSelectTrace = (trace: AgentOrchestrationTrace) => {
    state.setSelectedTraceId(trace.id);
    if (trace.agentId !== state.selectedAgentId) state.setSelectedAgentId(trace.agentId);
    onSelectTrace?.(trace);
  };

  return (
    <>
      <OrchestrationHeaderBar
        runId={state.model.runId}
        title={state.model.title}
        subtitle={state.model.subtitle}
        runState={state.effectiveRunState}
        paused={state.paused}
        activeAgents={state.summary.activeCount}
        totalAgents={state.summary.totalCount}
        tracesCount={state.model.traces.length}
        totalCostUsd={state.summary.totalCostUsd}
        labels={state.labels}
        formatValue={formatValue}
        onToggleRun={() => state.setPaused(!state.paused)}
      />
      <OrchestrationMainGrid
        uid={uid}
        state={state}
        formatValue={formatValue}
        onSelectTrace={handleSelectTrace}
      />
    </>
  );
};

const wrapOrchestrationShell = <TSource,>(
  props: AgentOrchestrationScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentOrchestrationScreen = <TSource = AgentOrchestrationData,>(
  props: AgentOrchestrationScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentOrchestrationState(props);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentOrchestrationProps(props)}
      data-slot="agent-orchestration-screen"
      data-run-state={state.effectiveRunState}
      className={cn(
        agentOrchestrationRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="min-h-full flex-1"
      >
        <OrchestrationWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectTrace={props.onSelectTrace}
        />
      </DataState>
    </div>
  );

  return wrapOrchestrationShell(props, content);
};
