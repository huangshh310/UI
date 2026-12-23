"use client";

/**
 * AgentRunScreen：单次自主智能体运行全流程页（状态控制条、执行计划、可展开工具调用、人工审批卡与可编辑草稿交付区）。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  countCompletedRunSteps,
  DEFAULT_AGENT_RUN_LABELS,
  firstRunItemId,
  isAgentRunDataEmpty,
  stripRunScreenProps,
  useRunControlledState,
} from "./agent-run-screen.a-model.js";
import { RunHeroSummary, RunScreenHeader } from "./agent-run-screen.b-header.js";
import { RunPlanSection, RunToolCallsSection } from "./agent-run-screen.c-execution.js";
import { RunApprovalSection, type RunApprovalOverride } from "./agent-run-screen.d-approval.js";
import {
  copyRunTextSafely,
  RunDraftPane,
  useRunDraftState,
  useRunToolExpansion,
} from "./agent-run-screen.e-draft.js";
import type {
  AgentRunData,
  AgentRunScreenProps,
  AgentRunStatus,
} from "./agent-run-screen.types.js";
import { agentRunRootVariants, runScrollAreaClass } from "./agent-run-screen.variants.js";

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

const useRunDraftHandlers = <TSource,>(props: AgentRunScreenProps<TSource>, b: RunBindings) => {
  const originalDraft = b.model.draft?.content ?? "";
  return {
    modified: b.draftContent !== originalDraft,
    onContentChange: (next: string) => {
      b.setDraftContent(next);
      b.setCopied(false);
    },
    onReset: () => {
      b.setDraftContent(originalDraft);
      b.setAccepted(false);
    },
    onCopy: () => {
      copyRunTextSafely(b.draftContent);
      b.setCopied(true);
      props.onCopyDraft?.(b.draftContent);
    },
    onAccept: () => {
      b.setAccepted(true);
      props.onAcceptDraft?.(b.draftContent);
    },
  };
};

const RunRightDetailsContent = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
}) => {
  const draftHandlers = useRunDraftHandlers(props, b);
  const handleDecision = (approvalId: string, status: "approved" | "rejected", comment: string) => {
    b.setApprovalOverrides((prev) => ({ ...prev, [approvalId]: { status, comment } }));
    if (status === "approved") props.onApprove?.(approvalId, comment);
    else props.onReject?.(approvalId, comment);
  };
  return (
    <div className="space-y-4">
      <RunApprovalSection
        approvals={b.model.approvals ?? []}
        overrides={b.approvalOverrides}
        labels={b.labels}
        onApprove={(id, note) => handleDecision(id, "approved", note)}
        onReject={(id, note) => handleDecision(id, "rejected", note)}
      />
      {b.model.draft && (
        <RunDraftPane
          draft={b.model.draft}
          content={b.draftContent}
          mode={b.draftMode}
          modified={draftHandlers.modified}
          accepted={b.accepted}
          copied={b.copied}
          panelAriaLabel={`${b.labels.draftPanelLabel} (${uid})`}
          labels={b.labels}
          onModeChange={b.setDraftMode}
          onContentChange={draftHandlers.onContentChange}
          onReset={draftHandlers.onReset}
          onCopy={draftHandlers.onCopy}
          onAccept={draftHandlers.onAccept}
        />
      )}
    </div>
  );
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
  const planSteps = b.model.planSteps ?? [];
  return (
    <section
      aria-label={`${b.labels.executionRegionLabel} (${uid})`}
      data-slot="agent-run-execution"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(runScrollAreaClass, "px-6 py-5")}
    >
      <div className="mx-auto max-w-[660px] space-y-5">
        <RunHeroSummary
          title={b.model.title ?? b.labels.planHeading}
          runId={b.model.runId}
          goal={b.model.goal}
          runStatus={b.runStatus}
          metrics={b.model.metrics}
          completedSteps={countCompletedRunSteps(planSteps)}
          totalSteps={planSteps.length}
          toolCallCount={b.model.toolCalls?.length ?? 0}
          formatValue={props.formatValue}
        />
        <RunPlanSection
          steps={planSteps}
          selectedStepId={b.selectedStepId}
          elapsedLabel={b.model.metrics?.elapsedLabel}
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
      </div>
    </section>
  );
};

const RunWorkspaceBody = <TSource,>({
  props,
  b,
  uid,
  inShell,
  rightPanelNode,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
  inShell: boolean;
  rightPanelNode: ReactNode;
}) => (
  <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[920px]:flex-row">
    <RunExecutionColumn props={props} b={b} uid={uid} />
    {!inShell && rightPanelNode && (
      <aside
        aria-label={`${b.labels.draftPanelLabel} (${uid})`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(
          runScrollAreaClass,
          "w-full shrink-0 border-t border-border/70 bg-card p-4 @[920px]:w-[360px] @[920px]:border-t-0 @[920px]:border-l",
        )}
      >
        {rightPanelNode}
      </aside>
    )}
  </div>
);

const RunScreenInner = <TSource,>({
  props,
  b,
  uid,
  inShell,
  domProps,
  rightPanelNode,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
  inShell: boolean;
  domProps: ReturnType<typeof stripRunScreenProps>;
  rightPanelNode: ReactNode;
}) => (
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
      <RunScreenHeader
        props={props}
        model={b.model}
        labels={b.labels}
        runStatus={b.runStatus}
        setRunStatus={b.setRunStatus}
      />
      <RunWorkspaceBody
        props={props}
        b={b}
        uid={uid}
        inShell={inShell}
        rightPanelNode={rightPanelNode}
      />
    </DataState>
  </div>
);

const hasRunRightPanel = (b: RunBindings): boolean =>
  b.resolvedStatus === "success" && Boolean((b.model.approvals?.length ?? 0) > 0 || b.model.draft);

export const AgentRunScreen = <TSource = AgentRunData,>(props: AgentRunScreenProps<TSource>) => {
  const uid = useId();
  const b = useRunScreenBindings(props);
  const inShell = Boolean(props.shell);
  const domProps = stripRunScreenProps(props);
  const rightPanelNode = hasRunRightPanel(b) ? (
    <RunRightDetailsContent props={props} b={b} uid={uid} />
  ) : null;
  const inner = (
    <RunScreenInner
      props={props}
      b={b}
      uid={uid}
      inShell={inShell}
      domProps={domProps}
      rightPanelNode={rightPanelNode}
    />
  );

  if (!props.shell) return inner;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      defaultWorkspaceOpen={Boolean(rightPanelNode)}
      defaultWorkspaceWidth={352}
      workspaceContent={rightPanelNode ?? undefined}
      className={props.className}
      style={props.style}
    >
      {inner}
    </AppShell>
  );
};
