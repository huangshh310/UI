"use client";

/**
 * AgentStepInspectorScreen：智能体单步深度检查器页。
 * 顶部展示步骤名、模型、耗时与成功率，下方三段式结构依次呈现输入数据、逐条处理详情
 * （含异常条目的「追问原因」交互展板与「单条重跑修复」操作）及最终输出。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  computeStepMetrics,
  DEFAULT_AGENT_STEP_INSPECTOR_LABELS,
  filterStepItems,
  isAgentStepInspectorDataEmpty,
  stripAgentStepInspectorProps,
  useStepControlledState,
} from "./agent-step-inspector-screen.a-model.js";
import { StepHeaderBar } from "./agent-step-inspector-screen.b-header.js";
import { StepPayloadPane } from "./agent-step-inspector-screen.c-payload.js";
import { StepItemsPane } from "./agent-step-inspector-screen.e-items.js";
import type {
  AgentStepInspectorData,
  AgentStepInspectorScreenProps,
  AgentStepItem,
  AgentStepItemFilter,
} from "./agent-step-inspector-screen.types.js";
import { agentStepInspectorRootVariants } from "./agent-step-inspector-screen.variants.js";

const EMPTY_STEP_DATA: AgentStepInspectorData = {
  stepName: "",
  model: "",
  status: "completed",
  durationMs: 0,
  input: { title: "", format: "JSON", recordCount: 0, summaryFields: [], rawPreview: "" },
  items: [],
  output: { title: "", format: "JSON", recordCount: 0, summaryFields: [], rawPreview: "" },
};

const useStepInspectorState = <TSource,>(props: AgentStepInspectorScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentStepInspectorData, TSource>(props);
  const model = adapted ?? EMPTY_STEP_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_STEP_INSPECTOR_LABELS, ...props.labels }),
    [props.labels],
  );
  const [itemFilter, setItemFilter] = useStepControlledState<AgentStepItemFilter>(
    props.itemFilter,
    props.defaultItemFilter ?? "all",
    props.onItemFilterChange,
  );
  const [activeWhyItemId, setActiveWhyItemId] = useStepControlledState<string | null>(
    props.activeWhyItemId,
    props.defaultActiveWhyItemId ?? null,
    props.onActiveWhyItemChange,
  );
  const [retriedIds, setRetriedIds] = useState<ReadonlySet<string>>(() => new Set());
  const metrics = useMemo(
    () => computeStepMetrics(model.items, model.successRate, retriedIds),
    [model.items, model.successRate, retriedIds],
  );
  const visibleItems = useMemo(
    () => filterStepItems(model.items, itemFilter, retriedIds),
    [model.items, itemFilter, retriedIds],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentStepInspectorDataEmpty(adapted)),
    itemFilter,
    setItemFilter,
    activeWhyItemId,
    setActiveWhyItemId,
    retriedIds,
    setRetriedIds,
    metrics,
    visibleItems,
  };
};

interface StepWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useStepInspectorState>;
  formatValue?: (value: number) => string;
  onAskWhy?: (item: AgentStepItem) => void;
  onRerunItem?: (item: AgentStepItem) => void;
}

const StepThreePaneBody = (props: StepWorkspaceProps) => {
  const { state, uid, formatValue } = props;
  const handleAskWhy = (item: AgentStepItem) => {
    const nextId = state.activeWhyItemId === item.id ? null : item.id;
    state.setActiveWhyItemId(nextId);
    if (nextId !== null) props.onAskWhy?.(item);
  };
  const handleRerun = (item: AgentStepItem) => {
    state.setRetriedIds((prev) => new Set(prev).add(item.id));
    props.onRerunItem?.(item);
  };

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden @[720px]:grid-cols-[260px_minmax(0,1fr)_272px]">
      <StepPayloadPane
        kind="input"
        regionLabel={`${state.labels.inputRegionLabel} (${uid})`}
        heading={state.labels.inputHeading}
        payload={state.model.input}
        labels={state.labels}
        formatValue={formatValue}
      />
      <StepItemsPane
        regionLabel={`${state.labels.itemsRegionLabel} (${uid})`}
        items={state.visibleItems}
        totalCount={state.metrics.totalCount}
        passedCount={state.metrics.passedCount}
        failedCount={state.metrics.failedCount}
        filter={state.itemFilter}
        activeWhyItemId={state.activeWhyItemId}
        retriedIds={state.retriedIds}
        labels={state.labels}
        formatValue={formatValue}
        onFilterChange={state.setItemFilter}
        onAskWhy={handleAskWhy}
        onRerunItem={handleRerun}
      />
      <StepPayloadPane
        kind="output"
        regionLabel={`${state.labels.outputRegionLabel} (${uid})`}
        heading={state.labels.outputHeading}
        payload={state.model.output}
        labels={state.labels}
        formatValue={formatValue}
      />
    </div>
  );
};

const StepInspectorWorkspace = (props: StepWorkspaceProps) => (
  <>
    <StepHeaderBar
      runId={props.state.model.runId}
      stepId={props.state.model.stepId}
      stepName={props.state.model.stepName}
      description={props.state.model.description}
      model={props.state.model.model}
      status={props.state.model.status}
      durationMs={props.state.model.durationMs}
      successRate={props.state.metrics.successRate}
      passedCount={props.state.metrics.passedCount}
      totalCount={props.state.metrics.totalCount}
      labels={props.state.labels}
      formatValue={props.formatValue}
    />
    <StepThreePaneBody {...props} />
  </>
);

const wrapStepInspectorShell = <TSource,>(
  props: AgentStepInspectorScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentStepInspectorScreen = <TSource = AgentStepInspectorData,>(
  props: AgentStepInspectorScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useStepInspectorState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentStepInspectorProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-step-inspector-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentStepInspectorRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <StepInspectorWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onAskWhy={props.onAskWhy}
          onRerunItem={props.onRerunItem}
        />
      </DataState>
    </div>
  );

  return wrapStepInspectorShell(props, domProps, screenNode);
};
