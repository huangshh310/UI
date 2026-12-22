"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useId, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_AGENT_INVESTIGATION_LABELS,
  isAgentInvestigationDataEmpty,
  layoutInvestigationSteps,
  resolveInvestigationEdges,
  stripAgentInvestigationProps,
  useAgentInvestigationControlledState,
} from "./agent-investigation-screen.a-model.js";
import { AgentInvestigationHeader } from "./agent-investigation-screen.b-header.js";
import { AgentInvestigationGraph } from "./agent-investigation-screen.c-graph.js";
import {
  AgentInvestigationSidePanel,
  type InvestigationFixOverride,
} from "./agent-investigation-screen.d-findings.js";
import type {
  AgentInvestigationFixDecision,
  AgentInvestigationScreenData,
  AgentInvestigationScreenLabels,
  AgentInvestigationScreenProps,
  AgentInvestigationStatus,
  AgentInvestigationStep,
} from "./agent-investigation-screen.types.js";
import {
  agentInvestigationRootVariants,
  agentInvestigationScrollClass,
} from "./agent-investigation-screen.variants.js";

const EMPTY_AGENT_INVESTIGATION_DATA: AgentInvestigationScreenData = {
  incident: {
    id: "",
    title: "",
    severity: "p2",
    impactScope: "",
    status: "investigating",
  },
  steps: [],
  findings: [],
};

const resolveDefaultStepId = (steps: readonly AgentInvestigationStep[]): string => {
  const joinStep = steps.find((step) => step.phase === "join");
  return joinStep?.id ?? steps[0]?.id ?? "";
};

const resolveEffectiveIncidentStatus = (
  baseStatus: AgentInvestigationStatus,
  fixOverride?: InvestigationFixOverride,
): AgentInvestigationStatus => {
  if (fixOverride?.status === "approved") return "mitigated";
  if (fixOverride?.status === "rejected") return "reopened";
  return baseStatus;
};

const useAgentInvestigationActions = <TSource,>(
  props: AgentInvestigationScreenProps<TSource>,
  steps: readonly AgentInvestigationStep[],
  setSelectedStepId: (next: string) => void,
  setFixOverride: (next: InvestigationFixOverride) => void,
) => {
  const handleSelectStep = useCallback(
    (step: AgentInvestigationStep) => {
      setSelectedStepId(step.id);
      props.onSelectStep?.(step);
    },
    [props, setSelectedStepId],
  );
  const handleLocateStep = useCallback(
    (stepId: string) => {
      const target = steps.find((item) => item.id === stepId);
      if (target) handleSelectStep(target);
    },
    [handleSelectStep, steps],
  );
  const handleApproveFix = useCallback(
    (decision: AgentInvestigationFixDecision) => {
      setFixOverride({ status: "approved", note: decision.note });
      props.onApproveFix?.(decision);
    },
    [props, setFixOverride],
  );
  const handleRejectFix = useCallback(
    (decision: AgentInvestigationFixDecision) => {
      setFixOverride({ status: "rejected", note: decision.note });
      props.onRejectFix?.(decision);
    },
    [props, setFixOverride],
  );
  return { handleSelectStep, handleLocateStep, handleApproveFix, handleRejectFix };
};

const useAgentInvestigationState = <TSource,>(props: AgentInvestigationScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentInvestigationScreenData, TSource>(props);
  const model = useMemo<AgentInvestigationScreenData>(
    () => adapted ?? EMPTY_AGENT_INVESTIGATION_DATA,
    [adapted],
  );
  const labels = useMemo<AgentInvestigationScreenLabels>(
    () => ({ ...DEFAULT_AGENT_INVESTIGATION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [selectedStepId, setSelectedStepId] = useAgentInvestigationControlledState<string>(
    props.selectedStepId,
    props.defaultSelectedStepId ?? resolveDefaultStepId(model.steps),
  );
  const [fixOverride, setFixOverride] = useState<InvestigationFixOverride | undefined>(undefined);
  const layout = useMemo(() => layoutInvestigationSteps(model.steps), [model.steps]);
  const edges = useMemo(() => resolveInvestigationEdges(model.steps), [model.steps]);
  const selectedStep = useMemo(
    () => model.steps.find((item) => item.id === selectedStepId) ?? model.steps[0] ?? null,
    [model.steps, selectedStepId],
  );
  const actions = useAgentInvestigationActions(
    props,
    model.steps,
    setSelectedStepId,
    setFixOverride,
  );

  return {
    model,
    labels,
    layout,
    edges,
    selectedStep,
    fixOverride,
    effectiveStatus: resolveEffectiveIncidentStatus(model.incident.status, fixOverride),
    ...actions,
    resolvedStatus: resolveDataStatus(props.status, isAgentInvestigationDataEmpty(adapted)),
  };
};

const AgentInvestigationBody = <TSource,>({
  uid,
  state,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useAgentInvestigationState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AgentInvestigationHeader
      incident={state.model.incident}
      effectiveStatus={state.effectiveStatus}
      labels={state.labels}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentInvestigationScrollClass}
    >
      <div className="grid grid-cols-1 gap-5 @[1060px]:grid-cols-[minmax(0,1fr)_360px]">
        <AgentInvestigationGraph
          regionLabel={`${state.labels.graphRegionLabel} (${uid})`}
          positioned={state.layout.positioned}
          edges={state.edges}
          width={state.layout.width}
          height={state.layout.height}
          selectedStep={state.selectedStep}
          labels={state.labels}
          formatValue={formatValue}
          onSelectStep={state.handleSelectStep}
        />
        <AgentInvestigationSidePanel
          findings={state.model.findings}
          fixProposal={state.model.fixProposal}
          fixOverride={state.fixOverride}
          labels={state.labels}
          onLocateStep={state.handleLocateStep}
          onApproveFix={state.handleApproveFix}
          onRejectFix={state.handleRejectFix}
        />
      </div>
    </div>
  </div>
);

export const AgentInvestigationScreen = <TSource = AgentInvestigationScreenData,>(
  props: AgentInvestigationScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentInvestigationState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentInvestigationProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-investigation-screen"
      data-status={state.effectiveStatus}
      className={cn(agentInvestigationRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentInvestigationBody uid={uid} state={state} formatValue={props.formatValue} />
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
