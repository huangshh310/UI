"use client";

/**
 * AiChatWorkflowScreen：对话驱动的自动化工作流画布构建台。
 * 左侧窄对话栏呈现需求流与建议修复卡片，右侧上方为点阵水平工作流画布，下方停靠执行日志与样例数据面板。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  computePassableWorkflowIds,
  DEFAULT_AI_CHAT_WORKFLOW_LABELS,
  deriveWorkflowState,
  isAiChatWorkflowDataEmpty,
  stripWorkflowScreenProps,
  useWorkflowControlledState,
} from "./ai-chat-workflow-screen.a-model.js";
import { WorkflowChatPane } from "./ai-chat-workflow-screen.b-chat.js";
import { WorkflowCanvasPane } from "./ai-chat-workflow-screen.c-canvas.js";
import type {
  AiChatWorkflowData,
  AiChatWorkflowScreenProps,
  AiWorkflowChatMessage,
} from "./ai-chat-workflow-screen.types.js";
import { aiChatWorkflowRootVariants } from "./ai-chat-workflow-screen.variants.js";

const EMPTY_WORKFLOW_DATA: AiChatWorkflowData = {
  title: "",
  messages: [],
  nodes: [],
  sampleRows: [],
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

const wrapWorkflowShell = <TSource,>(
  props: AiChatWorkflowScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      defaultSidebarCollapsed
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

const WorkflowWorkbenchBody = <TSource,>(p: {
  uid: string;
  props: AiChatWorkflowScreenProps<TSource>;
  state: ReturnType<typeof useWorkflowScreenState>;
  actions: ReturnType<typeof useWorkflowScreenActions>;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[820px]:grid-cols-[316px_minmax(0,1fr)]">
    <WorkflowChatPane
      regionLabel={`${p.state.labels.chatRegionLabel} (${p.uid})`}
      messages={p.state.messages}
      derived={p.state.derived}
      quickPrompts={p.state.model.quickPrompts ?? []}
      composerPlaceholder={p.state.model.composerPlaceholder}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onApplyFix={p.actions.onApplyFix}
      onSendMessage={p.actions.onSendMessage}
    />
    <WorkflowCanvasPane
      regionLabel={`${p.state.labels.canvasRegionLabel} (${p.uid})`}
      model={p.state.model}
      derived={p.state.derived}
      selectedNodeId={p.state.selectedNodeId}
      selectedSampleRowId={p.state.selectedSampleRowId}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onSelectNode={p.state.setSelectedNodeId}
      onSelectSampleRow={p.state.setSelectedSampleRowId}
      onRunSampleTest={p.actions.onRunSampleTest}
      onApproveProduction={p.actions.onApproveProduction}
    />
  </div>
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
        <WorkflowWorkbenchBody uid={uid} props={props} state={state} actions={actions} />
      </DataState>
    </div>
  );

  return wrapWorkflowShell(props, content);
};
