"use client";

/**
 * AiChatWorkflowScreen：对话驱动的自动化工作流画布构建台。
 * 左侧呈现对话流、建议修复卡片与生产确认门禁，右侧呈现分步工作流画布与样例数据行测试结果。
 */
import { cn } from "@matt-ui/utils";
import { Play, ShieldCheck, Workflow } from "lucide-react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  computePassableWorkflowIds,
  DEFAULT_AI_CHAT_WORKFLOW_LABELS,
  deriveWorkflowState,
  formatWorkflowNumber,
  getWorkflowEnvLabel,
  isAiChatWorkflowDataEmpty,
  stripWorkflowScreenProps,
  useWorkflowControlledState,
  type WorkflowDerivedState,
} from "./ai-chat-workflow-screen.a-model.js";
import { WorkflowChatPane } from "./ai-chat-workflow-screen.b-chat.js";
import { WorkflowCanvasPane } from "./ai-chat-workflow-screen.c-canvas.js";
import type {
  AiChatWorkflowData,
  AiChatWorkflowLabels,
  AiChatWorkflowScreenProps,
  AiWorkflowChatMessage,
} from "./ai-chat-workflow-screen.types.js";
import {
  aiChatWorkflowRootVariants,
  aiChatWorkflowStatusVariants,
  workflowPrimaryButtonClass,
  workflowSecondaryButtonClass,
} from "./ai-chat-workflow-screen.variants.js";

const EMPTY_WORKFLOW_DATA: AiChatWorkflowData = {
  title: "",
  messages: [],
  nodes: [],
  sampleRows: [],
};

interface WorkflowTopBarProps {
  model: AiChatWorkflowData;
  derived: WorkflowDerivedState;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onRunSampleTest: () => void;
  onApproveProduction: () => void;
}

const WorkflowTitleGroup = ({
  model,
  derived,
  labels,
}: Pick<WorkflowTopBarProps, "model" | "derived" | "labels">) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <Workflow className="size-4" aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">{model.title}</h2>
        <span className={aiChatWorkflowStatusVariants({ tone: derived.environment })}>
          {getWorkflowEnvLabel(derived.environment, labels)}
        </span>
      </div>
      {model.subtitle && (
        <p className="m-0 truncate text-xs text-muted-foreground">{model.subtitle}</p>
      )}
    </div>
  </div>
);

const WorkflowTopBar = ({
  model,
  derived,
  labels,
  formatValue,
  onRunSampleTest,
  onApproveProduction,
}: WorkflowTopBarProps) => {
  const passedText = formatWorkflowNumber(derived.passedCount, formatValue);
  const totalText = formatWorkflowNumber(derived.sampleRows.length, formatValue);

  return (
    <header
      data-slot="workflow-header"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"
    >
      <WorkflowTitleGroup model={model} derived={derived} labels={labels} />
      <div className="flex flex-wrap items-center gap-2">
        <span className="hidden text-xs text-muted-foreground @[640px]:inline">
          {labels.sampleSummary(passedText, totalText)}
        </span>
        <button type="button" onClick={onRunSampleTest} className={workflowSecondaryButtonClass}>
          <Play className="size-3.5" aria-hidden="true" />
          {labels.runSampleTest}
        </button>
        <button
          type="button"
          disabled={!derived.canApproveProduction || derived.isProductionApproved}
          onClick={onApproveProduction}
          className={workflowPrimaryButtonClass}
        >
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          {derived.isProductionApproved ? labels.productionEnabled : labels.approveProduction}
        </button>
      </div>
    </header>
  );
};

const useWorkflowSelectionState = <TSource,>(
  props: AiChatWorkflowScreenProps<TSource>,
  model: AiChatWorkflowData,
) => {
  const [selectedNodeId, setSelectedNodeId] = useWorkflowControlledState(
    props.selectedNodeId,
    props.defaultSelectedNodeId ?? model.nodes[0]?.id ?? "",
    props.onSelectNode,
  );
  const [selectedSampleRowId, setSelectedSampleRowId] = useWorkflowControlledState(
    props.selectedSampleRowId,
    props.defaultSelectedSampleRowId ?? model.sampleRows[0]?.id ?? "",
    props.onSelectSampleRow,
  );
  return { selectedNodeId, setSelectedNodeId, selectedSampleRowId, setSelectedSampleRowId };
};

const useWorkflowScreenState = <TSource,>(props: AiChatWorkflowScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatWorkflowData, TSource>(props);
  const model = adapted ?? EMPTY_WORKFLOW_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_CHAT_WORKFLOW_LABELS, ...props.labels }),
    [props.labels],
  );
  const selection = useWorkflowSelectionState(props, model);
  const [appliedFixIds, setAppliedFixIds] = useWorkflowControlledState<readonly string[]>(
    props.appliedFixIds,
    props.defaultAppliedFixIds ?? [],
  );
  const [productionApproved, setProductionApproved] = useWorkflowControlledState(
    props.productionApproved,
    props.defaultProductionApproved ?? Boolean(model.productionApproved),
  );
  const [passed, setPassed] = useState<{ rows: readonly string[]; nodes: readonly string[] }>({
    rows: [],
    nodes: [],
  });
  const [extraMessages, setExtraMessages] = useState<readonly AiWorkflowChatMessage[]>([]);
  const derived = useMemo(
    () => deriveWorkflowState(model, appliedFixIds, passed.rows, passed.nodes, productionApproved),
    [model, appliedFixIds, passed, productionApproved],
  );

  return {
    model,
    labels,
    derived,
    resolvedStatus: resolveDataStatus(props.status, isAiChatWorkflowDataEmpty(adapted)),
    messages: [...model.messages, ...extraMessages],
    ...selection,
    appliedFixIds,
    setAppliedFixIds,
    setPassed,
    setProductionApproved,
    setExtraMessages,
  };
};

const useWorkflowScreenActions = <TSource,>(
  props: AiChatWorkflowScreenProps<TSource>,
  state: ReturnType<typeof useWorkflowScreenState>,
) => ({
  onApplyFix: (fixId: string) => {
    if (!state.appliedFixIds.includes(fixId)) {
      state.setAppliedFixIds([...state.appliedFixIds, fixId]);
    }
    props.onApplyFix?.(fixId);
  },
  onRunSampleTest: () => {
    const passable = computePassableWorkflowIds(state.model, state.derived.appliedFixSet);
    state.setPassed((prev) => ({
      rows: [...new Set([...prev.rows, ...passable.rowIds])],
      nodes: [...new Set([...prev.nodes, ...passable.nodeIds])],
    }));
    props.onRunSampleTest?.();
  },
  onApproveProduction: () => {
    if (!state.derived.canApproveProduction || state.derived.isProductionApproved) return;
    state.setProductionApproved(true);
    props.onApproveProduction?.();
  },
  onSendMessage: (content: string) => {
    state.setExtraMessages((prev) => [
      ...prev,
      { id: `local-msg-${prev.length + 1}`, role: "user", content },
    ]);
    props.onSendMessage?.(content);
  },
});

interface WorkflowScreenLayoutProps {
  uid: string;
  state: ReturnType<typeof useWorkflowScreenState>;
  actions: ReturnType<typeof useWorkflowScreenActions>;
  formatValue?: (value: number) => string;
}

const WorkflowScreenLayout = ({ uid, state, actions, formatValue }: WorkflowScreenLayoutProps) => (
  <>
    <WorkflowTopBar
      model={state.model}
      derived={state.derived}
      labels={state.labels}
      formatValue={formatValue}
      onRunSampleTest={actions.onRunSampleTest}
      onApproveProduction={actions.onApproveProduction}
    />
    <div className="grid min-h-0 flex-1 grid-cols-1 @[820px]:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
      <WorkflowChatPane
        regionLabel={`${state.labels.chatRegionLabel} (${uid})`}
        messages={state.messages}
        derived={state.derived}
        quickPrompts={state.model.quickPrompts ?? []}
        composerPlaceholder={state.model.composerPlaceholder}
        labels={state.labels}
        formatValue={formatValue}
        onApplyFix={actions.onApplyFix}
        onSendMessage={actions.onSendMessage}
      />
      <WorkflowCanvasPane
        regionLabel={`${state.labels.canvasRegionLabel} (${uid})`}
        derived={state.derived}
        selectedNodeId={state.selectedNodeId}
        selectedSampleRowId={state.selectedSampleRowId}
        labels={state.labels}
        formatValue={formatValue}
        onSelectNode={state.setSelectedNodeId}
        onSelectSampleRow={state.setSelectedSampleRowId}
      />
    </div>
  </>
);

const wrapWorkflowShell = <TSource,>(
  props: AiChatWorkflowScreenProps<TSource>,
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

export const AiChatWorkflowScreen = <TSource = AiChatWorkflowData,>(
  props: AiChatWorkflowScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useWorkflowScreenState(props);
  const actions = useWorkflowScreenActions(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripWorkflowScreenProps(props)}
      data-slot="ai-chat-workflow-screen"
      data-environment={state.derived.environment}
      className={cn(
        aiChatWorkflowRootVariants({ embedded: isEmbedded }),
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
        <WorkflowScreenLayout
          uid={uid}
          state={state}
          actions={actions}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapWorkflowShell(props, content);
};
