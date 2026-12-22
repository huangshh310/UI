"use client";

/**
 * AgentRunScreen：单次自主智能体运行全流程页（状态控制条、执行计划、可展开工具调用、人工审批卡与可编辑草稿交付区）。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  countCompletedRunSteps,
  DEFAULT_AGENT_RUN_LABELS,
  firstRunItemId,
  isAgentRunDataEmpty,
  stripRunScreenProps,
  useRunControlledState,
} from "./agent-run-screen.a-model.js";
import { RunStatusBar } from "./agent-run-screen.b-header.js";
import { RunPlanSection, RunToolCallsSection } from "./agent-run-screen.c-execution.js";
import { RunApprovalSection, type RunApprovalOverride } from "./agent-run-screen.d-approval.js";
import { RunDraftPane } from "./agent-run-screen.e-draft.js";
import type {
  AgentRunData,
  AgentRunScreenProps,
  AgentRunStatus,
} from "./agent-run-screen.types.js";
import { agentRunRootVariants, runScrollAreaClass } from "./agent-run-screen.variants.js";

const useRunToolExpansion = <TSource,>(
  props: AgentRunScreenProps<TSource>,
  model: AgentRunData,
) => {
  const initialExpanded = useMemo(
    () => props.defaultExpandedToolCallIds ?? (model.toolCalls?.[0] ? [model.toolCalls[0].id] : []),
    [props.defaultExpandedToolCallIds, model.toolCalls],
  );
  const [internalExpanded, setInternalExpanded] = useState<readonly string[]>(initialExpanded);
  const expandedIds = props.expandedToolCallIds ?? internalExpanded;

  const toggleToolCall = (toolCallId: string, expanded: boolean) => {
    if (props.expandedToolCallIds === undefined) {
      setInternalExpanded((prev) =>
        expanded ? [...prev, toolCallId] : prev.filter((id) => id !== toolCallId),
      );
    }
    props.onToggleToolCall?.(toolCallId, expanded);
  };
  return { expandedIds, toggleToolCall };
};

const useRunDraftState = <TSource,>(props: AgentRunScreenProps<TSource>, model: AgentRunData) => {
  const [draftMode, setDraftMode] = useRunControlledState(
    props.draftMode,
    props.defaultDraftMode ?? "review",
    props.onDraftModeChange,
  );
  const [draftContent, setDraftContent] = useRunControlledState(
    props.draftContent,
    props.defaultDraftContent ?? model.draft?.content ?? "",
    props.onDraftChange,
  );
  const [accepted, setAccepted] = useState(Boolean(model.draft?.accepted));
  const [copied, setCopied] = useState(false);
  return {
    draftMode,
    setDraftMode,
    draftContent,
    setDraftContent,
    accepted,
    setAccepted,
    copied,
    setCopied,
  };
};

const useRunScreenBindings = <TSource,>(props: AgentRunScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentRunData, TSource>(props);
  const model = useMemo<AgentRunData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_RUN_LABELS, ...props.labels }), [props.labels]);
  const resolvedStatus = resolveDataStatus(props.status, isAgentRunDataEmpty(adapted));
  const [runStatus, setRunStatus] = useRunControlledState<AgentRunStatus>(
    props.runStatus,
    props.defaultRunStatus ?? model.runStatus ?? "running",
    props.onRunStatusChange,
  );
  const [selectedStepId, setSelectedStepId] = useState(firstRunItemId(model.planSteps));
  const [approvalOverrides, setApprovalOverrides] = useState<Record<string, RunApprovalOverride>>(
    {},
  );
  const draft = useRunDraftState(props, model);
  const tools = useRunToolExpansion(props, model);
  return {
    model,
    labels,
    resolvedStatus,
    runStatus,
    setRunStatus,
    selectedStepId,
    setSelectedStepId,
    approvalOverrides,
    setApprovalOverrides,
    ...draft,
    ...tools,
  };
};

type RunBindings = ReturnType<typeof useRunScreenBindings>;

const copyTextSafely = (text: string) => {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(text).catch(() => {});
  }
};

const RunExecutionColumn = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
}) => {
  const handleDecision = (approvalId: string, status: "approved" | "rejected", comment: string) => {
    b.setApprovalOverrides((prev) => ({ ...prev, [approvalId]: { status, comment } }));
    if (status === "approved") props.onApprove?.(approvalId, comment);
    else props.onReject?.(approvalId, comment);
  };
  return (
    <section
      aria-label={`${b.labels.executionRegionLabel} (${uid})`}
      data-slot="agent-run-execution"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(runScrollAreaClass, "space-y-5 p-4")}
    >
      <RunApprovalSection
        approvals={b.model.approvals ?? []}
        overrides={b.approvalOverrides}
        labels={b.labels}
        onApprove={(id, note) => handleDecision(id, "approved", note)}
        onReject={(id, note) => handleDecision(id, "rejected", note)}
      />
      <RunPlanSection
        steps={b.model.planSteps ?? []}
        selectedStepId={b.selectedStepId}
        labels={b.labels}
        onSelectStep={(id) => {
          b.setSelectedStepId(id);
          props.onSelectStep?.(id);
        }}
      />
      <RunToolCallsSection
        toolCalls={b.model.toolCalls ?? []}
        expandedIds={b.expandedIds}
        labels={b.labels}
        formatValue={props.formatValue}
        onToggleToolCall={b.toggleToolCall}
      />
    </section>
  );
};

const RunMainWorkspace = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
}) => {
  const originalDraft = b.model.draft?.content ?? "";
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[920px]:flex-row">
      <RunExecutionColumn props={props} b={b} uid={uid} />
      {b.model.draft && (
        <RunDraftPane
          draft={b.model.draft}
          content={b.draftContent}
          mode={b.draftMode}
          modified={b.draftContent !== originalDraft}
          accepted={b.accepted}
          copied={b.copied}
          panelAriaLabel={`${b.labels.draftPanelLabel} (${uid})`}
          labels={b.labels}
          onModeChange={b.setDraftMode}
          onContentChange={(next) => {
            b.setDraftContent(next);
            b.setCopied(false);
          }}
          onReset={() => {
            b.setDraftContent(originalDraft);
            b.setAccepted(false);
          }}
          onCopy={() => {
            copyTextSafely(b.draftContent);
            b.setCopied(true);
            props.onCopyDraft?.(b.draftContent);
          }}
          onAccept={() => {
            b.setAccepted(true);
            props.onAcceptDraft?.(b.draftContent);
          }}
        />
      )}
    </div>
  );
};

const RunScreenHeader = <TSource,>({
  props,
  b,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
}) => {
  const planSteps = b.model.planSteps ?? [];
  return (
    <RunStatusBar
      title={b.model.title ?? b.labels.planHeading}
      runId={b.model.runId}
      goal={b.model.goal}
      runStatus={b.runStatus}
      metrics={b.model.metrics}
      completedSteps={countCompletedRunSteps(planSteps)}
      totalSteps={planSteps.length}
      labels={b.labels}
      formatValue={props.formatValue}
      onPause={() => {
        b.setRunStatus("paused");
        props.onPause?.();
      }}
      onResume={() => {
        b.setRunStatus("running");
        props.onResume?.();
      }}
      onCancel={() => {
        b.setRunStatus("cancelled");
        props.onCancel?.();
      }}
      onRerun={() => {
        b.setRunStatus("running");
        props.onRerun?.();
      }}
    />
  );
};

export const AgentRunScreen = <TSource = AgentRunData,>(props: AgentRunScreenProps<TSource>) => {
  const uid = useId();
  const b = useRunScreenBindings(props);
  const inShell = Boolean(props.shell);
  const domProps = stripRunScreenProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-run-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentRunRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={b.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={b.labels}
        className="flex h-full min-h-0 w-full min-w-0 flex-col"
      >
        <RunScreenHeader props={props} b={b} />
        <RunMainWorkspace props={props} b={b} uid={uid} />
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
