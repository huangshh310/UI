"use client";

/**
 * AgentHandoffsScreen：单次运行泳道交接视图页。
 * 按参与者（人工成员、智能体、外部工具）划分水平泳道，展示每次控制权交接的方向指示连线与交接节点，
 * 页面内嵌待人工拍板的交接审批操作条，右侧抽屉查看所选交接节点的完整上下文载荷。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  applyHandoffDecisionOverrides,
  DEFAULT_AGENT_HANDOFFS_LABELS,
  filterHandoffRecords,
  isAgentHandoffsDataEmpty,
  pickDefaultHandoffId,
  resolveDerivedRunStatus,
  sortHandoffRecords,
  stripAgentHandoffsProps,
  useHandoffsControlledState,
  type HandoffDecisionOverride,
} from "./agent-handoffs-screen.a-model.js";
import { HandoffsApprovalBar, HandoffsHeaderBar } from "./agent-handoffs-screen.b-approval.js";
import { HandoffsSwimlanesPane } from "./agent-handoffs-screen.c-lanes.js";
import { HandoffsDetailPane } from "./agent-handoffs-screen.d-detail.js";
import type {
  AgentHandoffFilter,
  AgentHandoffRecord,
  AgentHandoffsData,
  AgentHandoffsScreenProps,
} from "./agent-handoffs-screen.types.js";
import { agentHandoffsRootVariants } from "./agent-handoffs-screen.variants.js";

const EMPTY_HANDOFFS_DATA: AgentHandoffsData = {
  title: "",
  runId: "",
  participants: [],
  handoffs: [],
};

const useHandoffsDerivedLists = (
  model: AgentHandoffsData,
  filter: AgentHandoffFilter,
  decisions: Readonly<Record<string, HandoffDecisionOverride>>,
) => {
  const effectiveHandoffs = useMemo(
    () => applyHandoffDecisionOverrides(sortHandoffRecords(model.handoffs), decisions),
    [model.handoffs, decisions],
  );
  const participantsById = useMemo(
    () => new Map(model.participants.map((item) => [item.id, item])),
    [model.participants],
  );
  const laneIndexById = useMemo(
    () => new Map(model.participants.map((item, idx) => [item.id, idx])),
    [model.participants],
  );
  const filteredHandoffs = useMemo(
    () => filterHandoffRecords(effectiveHandoffs, participantsById, filter),
    [effectiveHandoffs, participantsById, filter],
  );
  return { effectiveHandoffs, participantsById, laneIndexById, filteredHandoffs };
};

const useHandoffsState = <TSource,>(props: AgentHandoffsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentHandoffsData, TSource>(props);
  const model = adapted ?? EMPTY_HANDOFFS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_HANDOFFS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [filter, setFilter] = useState<AgentHandoffFilter>("all");
  const [decisions, setDecisions] = useState<Record<string, HandoffDecisionOverride>>({});
  const derived = useHandoffsDerivedLists(model, filter, decisions);
  const [selectedHandoffId, setSelectedHandoffId] = useHandoffsControlledState(
    props.selectedHandoffId,
    props.defaultSelectedHandoffId ?? pickDefaultHandoffId(derived.effectiveHandoffs),
    props.onSelectHandoff,
  );
  const selectedHandoff =
    derived.effectiveHandoffs.find((item) => item.id === selectedHandoffId) ??
    derived.filteredHandoffs[0] ??
    derived.effectiveHandoffs[0];

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentHandoffsDataEmpty(adapted)),
    filter,
    setFilter,
    setDecisions,
    ...derived,
    selectedHandoff,
    selectedHandoffId: selectedHandoff?.id ?? "",
    setSelectedHandoffId,
  };
};

interface HandoffsWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useHandoffsState>;
  formatValue?: (value: number) => string;
  onApproveHandoff?: (handoff: AgentHandoffRecord, note: string) => void;
  onRejectHandoff?: (handoff: AgentHandoffRecord, note: string) => void;
}

const HandoffsSplitBody = ({
  uid,
  state,
  formatValue,
}: Pick<HandoffsWorkspaceProps, "uid" | "state" | "formatValue">) => (
  <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[720px]:flex-row">
    <HandoffsSwimlanesPane
      regionLabel={`${state.labels.swimlanesRegionLabel} (${uid})`}
      participants={state.model.participants}
      handoffs={state.filteredHandoffs}
      participantsById={state.participantsById}
      laneIndexById={state.laneIndexById}
      selectedHandoffId={state.selectedHandoffId}
      filter={state.filter}
      labels={state.labels}
      formatValue={formatValue}
      onFilterChange={state.setFilter}
      onSelectHandoff={state.setSelectedHandoffId}
    />
    <HandoffsDetailPane
      regionLabel={`${state.labels.detailRegionLabel} (${uid})`}
      handoff={state.selectedHandoff}
      participantsById={state.participantsById}
      labels={state.labels}
      formatValue={formatValue}
    />
  </div>
);

const HandoffsWorkspace = ({
  uid,
  state,
  formatValue,
  onApproveHandoff,
  onRejectHandoff,
}: HandoffsWorkspaceProps) => {
  const pending = state.effectiveHandoffs.filter((item) => item.status === "pending_approval");
  const activePending =
    state.selectedHandoff?.status === "pending_approval" ? state.selectedHandoff : pending[0];
  const handleApprove = (handoff: AgentHandoffRecord, note: string) => {
    state.setDecisions((prev) => ({ ...prev, [handoff.id]: { status: "approved", note } }));
    onApproveHandoff?.(handoff, note);
  };
  const handleReject = (handoff: AgentHandoffRecord, note: string) => {
    state.setDecisions((prev) => ({ ...prev, [handoff.id]: { status: "rejected", note } }));
    onRejectHandoff?.(handoff, note);
  };

  return (
    <>
      <HandoffsHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        runId={state.model.runId}
        runStatus={resolveDerivedRunStatus(state.effectiveHandoffs, state.model.runStatus)}
        participantsCount={state.model.participants.length}
        handoffsCount={state.effectiveHandoffs.length}
        pendingCount={pending.length}
        totalDurationMs={state.model.totalDurationMs}
        labels={state.labels}
        formatValue={formatValue}
      />
      <HandoffsApprovalBar
        regionLabel={`${state.labels.approvalRegionLabel} (${uid})`}
        pendingHandoff={activePending}
        pendingCount={pending.length}
        participantsById={state.participantsById}
        labels={state.labels}
        formatValue={formatValue}
        onSelectHandoff={state.setSelectedHandoffId}
        onApproveHandoff={handleApprove}
        onRejectHandoff={handleReject}
      />
      <HandoffsSplitBody uid={uid} state={state} formatValue={formatValue} />
    </>
  );
};

const wrapHandoffsShell = <TSource,>(
  props: AgentHandoffsScreenProps<TSource>,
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

export const AgentHandoffsScreen = <TSource = AgentHandoffsData,>(
  props: AgentHandoffsScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useHandoffsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentHandoffsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-handoffs-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentHandoffsRootVariants({ inShell }), !inShell && props.className)}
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
        <HandoffsWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onApproveHandoff={props.onApproveHandoff}
          onRejectHandoff={props.onRejectHandoff}
        />
      </DataState>
    </div>
  );

  return wrapHandoffsShell(props, domProps, screenNode);
};
