"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_AGENT_ANALYTICS_LABELS,
  filterAndSortAgentModels,
  isAgentAnalyticsDataEmpty,
  stripAgentAnalyticsProps,
  useAgentAnalyticsControlledState,
} from "./agent-analytics-screen.a-model.js";
import { AgentAnalyticsHeader, AgentAnalyticsKpiGrid } from "./agent-analytics-screen.b-header.js";
import { AgentAnalyticsTrendChart } from "./agent-analytics-screen.c-trend.js";
import { AgentAnalyticsModelsTable } from "./agent-analytics-screen.d-table.js";
import type {
  AgentAnalyticsModelItem,
  AgentAnalyticsModelSortKey,
  AgentAnalyticsScreenData,
  AgentAnalyticsScreenLabels,
  AgentAnalyticsScreenProps,
  AgentAnalyticsSortDirection,
} from "./agent-analytics-screen.types.js";
import {
  agentAnalyticsRootVariants,
  agentAnalyticsScrollClass,
} from "./agent-analytics-screen.variants.js";

const EMPTY_AGENT_ANALYTICS_DATA: AgentAnalyticsScreenData = {
  summary: {
    totalRuns: 0,
    successRate: 0,
    totalTokens: 0,
    estimatedCostUsd: 0,
  },
  trend: [],
  models: [],
};

const useAgentAnalyticsSort = <TSource,>(props: AgentAnalyticsScreenProps<TSource>) => {
  const [sortKey, setSortKey] = useAgentAnalyticsControlledState<AgentAnalyticsModelSortKey>(
    props.sortKey,
    props.defaultSortKey ?? "tokens",
  );
  const [sortDirection, setSortDirection] =
    useAgentAnalyticsControlledState<AgentAnalyticsSortDirection>(
      props.sortDirection,
      props.defaultSortDirection ?? "desc",
    );
  const handleSort = useCallback(
    (nextKey: AgentAnalyticsModelSortKey) => {
      const nextDir: AgentAnalyticsSortDirection =
        sortKey === nextKey && sortDirection === "desc" ? "asc" : "desc";
      setSortKey(nextKey);
      setSortDirection(nextDir);
      props.onSortChange?.(nextKey, nextDir);
    },
    [props, setSortDirection, setSortKey, sortDirection, sortKey],
  );
  return { sortKey, sortDirection, handleSort };
};

const useAgentAnalyticsSelections = <TSource,>(
  props: AgentAnalyticsScreenProps<TSource>,
  model: AgentAnalyticsScreenData,
) => {
  const periods = useMemo(() => model.periods ?? [], [model.periods]);
  const [selectedPeriod, setSelectedPeriod] = useAgentAnalyticsControlledState<string>(
    props.period,
    props.defaultPeriod ?? model.defaultPeriod ?? periods[0]?.id ?? "7d",
    props.onPeriodChange,
  );
  const [activeModelId, setActiveModelId] = useAgentAnalyticsControlledState<string | null>(
    props.activeModelId,
    props.defaultActiveModelId ?? null,
  );
  const [selectedModelId, setSelectedModelId] = useAgentAnalyticsControlledState<string>(
    props.selectedModelId,
    props.defaultSelectedModelId ?? "",
  );

  const handleToggleModelFilter = useCallback(
    (item: AgentAnalyticsModelItem) => {
      const nextItem = activeModelId === item.id ? null : item;
      setActiveModelId(nextItem ? nextItem.id : null);
      props.onToggleModelFilter?.(nextItem);
    },
    [activeModelId, props, setActiveModelId],
  );
  const handleClearModelFilter = useCallback(() => {
    setActiveModelId(null);
    props.onToggleModelFilter?.(null);
  }, [props, setActiveModelId]);
  const handleSelectModel = useCallback(
    (item: AgentAnalyticsModelItem) => {
      setSelectedModelId(item.id);
      props.onSelectModel?.(item);
    },
    [props, setSelectedModelId],
  );

  return {
    periods,
    selectedPeriod,
    setSelectedPeriod,
    activeModelId,
    selectedModelId,
    handleToggleModelFilter,
    handleClearModelFilter,
    handleSelectModel,
  };
};

const useAgentAnalyticsState = <TSource,>(props: AgentAnalyticsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentAnalyticsScreenData, TSource>(props);
  const model = useMemo<AgentAnalyticsScreenData>(
    () => adapted ?? EMPTY_AGENT_ANALYTICS_DATA,
    [adapted],
  );
  const labels = useMemo<AgentAnalyticsScreenLabels>(
    () => ({ ...DEFAULT_AGENT_ANALYTICS_LABELS, ...props.labels }),
    [props.labels],
  );
  const selections = useAgentAnalyticsSelections(props, model);
  const sort = useAgentAnalyticsSort(props);
  const visibleModels = useMemo(
    () =>
      filterAndSortAgentModels(
        model.models,
        selections.activeModelId,
        sort.sortKey,
        sort.sortDirection,
      ),
    [model.models, selections.activeModelId, sort.sortDirection, sort.sortKey],
  );
  const toneIndexById = useMemo(
    () => new Map(model.models.map((item, idx) => [item.id, idx])),
    [model.models],
  );
  const activeModelName = useMemo(
    () => model.models.find((item) => item.id === selections.activeModelId)?.name ?? null,
    [model.models, selections.activeModelId],
  );

  return {
    model,
    labels,
    ...selections,
    ...sort,
    visibleModels,
    toneIndexById,
    activeModelName,
    resolvedStatus: resolveDataStatus(props.status, isAgentAnalyticsDataEmpty(adapted)),
  };
};

const AgentAnalyticsContent = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentAnalyticsScrollClass}
  >
    <AgentAnalyticsKpiGrid
      summary={state.model.summary}
      labels={state.labels}
      formatValue={formatValue}
    />
    {state.model.trend.length > 0 && state.model.models.length > 0 && (
      <AgentAnalyticsTrendChart
        trend={state.model.trend}
        models={state.model.models}
        activeModelId={state.activeModelId}
        labels={state.labels}
        formatValue={formatValue}
        onToggleModel={state.handleToggleModelFilter}
        onClearFilter={state.handleClearModelFilter}
      />
    )}
    <AgentAnalyticsModelsTable
      models={state.visibleModels}
      toneIndexById={state.toneIndexById}
      activeModelName={state.activeModelName}
      selectedModelId={state.selectedModelId}
      sortKey={state.sortKey}
      sortDirection={state.sortDirection}
      labels={state.labels}
      formatValue={formatValue}
      onSort={state.handleSort}
      onSelectModel={state.handleSelectModel}
      onClearFilter={state.handleClearModelFilter}
    />
  </div>
);

const AgentAnalyticsBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AgentAnalyticsHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      projectName={state.model.projectName}
      periods={state.periods}
      selectedPeriod={state.selectedPeriod}
      labels={state.labels}
      onPeriodChange={state.setSelectedPeriod}
    />
    <AgentAnalyticsContent state={state} formatValue={formatValue} />
  </div>
);

export const AgentAnalyticsScreen = <TSource = AgentAnalyticsScreenData,>(
  props: AgentAnalyticsScreenProps<TSource>,
) => {
  const state = useAgentAnalyticsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentAnalyticsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-analytics-screen"
      className={cn(agentAnalyticsRootVariants({ inShell }), !inShell && props.className)}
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
        className="flex min-h-0 flex-1 flex-col"
      >
        <AgentAnalyticsBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
