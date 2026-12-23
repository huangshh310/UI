"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  computeLiveWorkloadSummary,
  DEFAULT_AGENT_WORKLOAD_LABELS,
  isAgentWorkloadDataEmpty,
  makeWorkloadSlotKey,
  resolveEffectiveWorkloadAgent,
  resolveWorkloadSelection,
  stripAgentWorkloadProps,
  useAgentWorkloadControlledState,
  type AgentWorkloadOverride,
} from "./agent-workload-screen.a-model.js";
import { AgentWorkloadHeader, AgentWorkloadSummaryGrid } from "./agent-workload-screen.b-header.js";
import { AgentWorkloadHeatmap } from "./agent-workload-screen.c-heatmap.js";
import { AgentWorkloadLimitsPanel } from "./agent-workload-screen.d-limits.js";
import type {
  AgentWorkloadAgent,
  AgentWorkloadLimitAction,
  AgentWorkloadScreenData,
  AgentWorkloadScreenLabels,
  AgentWorkloadScreenProps,
  AgentWorkloadSlotSelection,
} from "./agent-workload-screen.types.js";
import {
  agentWorkloadRootVariants,
  agentWorkloadScrollClass,
} from "./agent-workload-screen.variants.js";

const EMPTY_AGENT_WORKLOAD_DATA: AgentWorkloadScreenData = {
  hours: [],
  currentHour: "",
  summary: {
    busiestHour: "",
    maxWaitSeconds: 0,
    liveUtilizationPercent: 0,
  },
  agents: [],
};

const createEmptyOverrides = (): Record<string, AgentWorkloadOverride> =>
  Object.create(null) as Record<string, AgentWorkloadOverride>;

const computeNextOverride = (
  agent: AgentWorkloadAgent,
  action: AgentWorkloadLimitAction,
): { nextLimit: number; nextPaused: boolean } => {
  const minLimit = agent.minLimit ?? 1;
  const maxLimit = agent.maxLimit ?? 32;
  const paused = agent.status === "paused";
  if (action === "increase") {
    return { nextLimit: Math.min(maxLimit, agent.quotaLimit + 1), nextPaused: paused };
  }
  if (action === "decrease") {
    return { nextLimit: Math.max(minLimit, agent.quotaLimit - 1), nextPaused: paused };
  }
  return { nextLimit: agent.quotaLimit, nextPaused: action === "pause" };
};

const useAgentWorkloadOverrides = <TSource,>(
  props: AgentWorkloadScreenProps<TSource>,
  model: AgentWorkloadScreenData,
) => {
  const [overrides, setOverrides] =
    useState<Record<string, AgentWorkloadOverride>>(createEmptyOverrides);
  const effectiveAgents = useMemo(
    () => model.agents.map((agent) => resolveEffectiveWorkloadAgent(agent, overrides)),
    [model.agents, overrides],
  );
  const liveSummary = useMemo(
    () => computeLiveWorkloadSummary(model, effectiveAgents, Object.keys(overrides).length > 0),
    [effectiveAgents, model, overrides],
  );
  const handleAdjustLimit = useCallback(
    (agent: AgentWorkloadAgent, action: AgentWorkloadLimitAction) => {
      const { nextLimit, nextPaused } = computeNextOverride(agent, action);
      setOverrides((prev) => {
        const next = createEmptyOverrides();
        Object.assign(next, prev);
        next[agent.id] = { quotaLimit: nextLimit, paused: nextPaused };
        return next;
      });
      props.onAdjustLimit?.({
        agentId: agent.id,
        agentName: agent.name,
        action,
        previousLimit: agent.quotaLimit,
        nextLimit,
        paused: nextPaused,
      });
    },
    [props],
  );
  return { effectiveAgents, liveSummary, handleAdjustLimit };
};

const useAgentWorkloadState = <TSource,>(props: AgentWorkloadScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentWorkloadScreenData, TSource>(props);
  const model = useMemo<AgentWorkloadScreenData>(
    () => adapted ?? EMPTY_AGENT_WORKLOAD_DATA,
    [adapted],
  );
  const labels = useMemo<AgentWorkloadScreenLabels>(
    () => ({ ...DEFAULT_AGENT_WORKLOAD_LABELS, ...props.labels }),
    [props.labels],
  );
  const defaultKey =
    props.defaultSelectedSlotKey ??
    (model.agents[0] && model.currentHour
      ? makeWorkloadSlotKey(model.agents[0].id, model.currentHour)
      : "");
  const [selectedSlotKey, setSelectedSlotKey] = useAgentWorkloadControlledState<string>(
    props.selectedSlotKey,
    defaultKey,
  );
  const { effectiveAgents, liveSummary, handleAdjustLimit } = useAgentWorkloadOverrides(
    props,
    model,
  );
  const selectedSlot = useMemo(
    () => resolveWorkloadSelection(effectiveAgents, selectedSlotKey, model.currentHour),
    [effectiveAgents, model.currentHour, selectedSlotKey],
  );
  const handleSelectSlot = useCallback(
    (selection: AgentWorkloadSlotSelection) => {
      setSelectedSlotKey(makeWorkloadSlotKey(selection.agentId, selection.hour));
      props.onSelectSlot?.(selection);
    },
    [props, setSelectedSlotKey],
  );

  return {
    model,
    labels,
    effectiveAgents,
    liveSummary,
    selectedSlotKey,
    selectedSlot,
    handleSelectSlot,
    handleAdjustLimit,
    resolvedStatus: resolveDataStatus(props.status, isAgentWorkloadDataEmpty(adapted)),
  };
};

const AgentWorkloadBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentWorkloadState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AgentWorkloadHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      currentHour={state.model.currentHour}
      labels={state.labels}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentWorkloadScrollClass}
    >
      <AgentWorkloadSummaryGrid
        summary={state.liveSummary}
        labels={state.labels}
        formatValue={formatValue}
      />
      <div className="grid grid-cols-1 gap-4 @[1020px]:grid-cols-[minmax(0,1fr)_328px]">
        <AgentWorkloadHeatmap
          agents={state.effectiveAgents}
          hours={state.model.hours}
          currentHour={state.model.currentHour}
          selectedSlotKey={state.selectedSlotKey}
          selectedSlot={state.selectedSlot}
          labels={state.labels}
          formatValue={formatValue}
          onSelectSlot={state.handleSelectSlot}
        />
        <AgentWorkloadLimitsPanel
          agents={state.effectiveAgents}
          labels={state.labels}
          formatValue={formatValue}
          onAdjust={state.handleAdjustLimit}
        />
      </div>
    </div>
  </div>
);

export const AgentWorkloadScreen = <TSource = AgentWorkloadScreenData,>(
  props: AgentWorkloadScreenProps<TSource>,
) => {
  const state = useAgentWorkloadState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentWorkloadProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-workload-screen"
      className={cn(agentWorkloadRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentWorkloadBody state={state} formatValue={props.formatValue} />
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
