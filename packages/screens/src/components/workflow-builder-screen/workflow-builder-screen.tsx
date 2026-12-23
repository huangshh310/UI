"use client";

/**
 * WorkflowBuilderScreen：可视化节点曲线画布构建器。
 * 左侧为可点击/拖拽添加的节点面板，中央为 SVG 贝塞尔曲线连接节点画布，
 * 右侧为节点配置检查器，顶部控制条支持按步骤顺序点亮执行轨迹并展示单步耗时。
 */
import { cn } from "@matt-ui/utils";
import { useId, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import { stripWorkflowBuilderProps } from "./workflow-builder-screen.a-model.js";
import { BuilderTopBar, BuilderTraceBar } from "./workflow-builder-screen.b-header.js";
import { BuilderPalettePane } from "./workflow-builder-screen.b-palette.js";
import { BuilderCanvasPane } from "./workflow-builder-screen.c-canvas.js";
import { BuilderInspectorPane } from "./workflow-builder-screen.d-inspector.js";
import {
  createWorkflowBuilderActions,
  useWorkflowBuilderState,
} from "./workflow-builder-screen.e-state.js";
import type {
  WorkflowBuilderData,
  WorkflowBuilderNode,
  WorkflowBuilderScreenProps,
} from "./workflow-builder-screen.types.js";
import { workflowBuilderRootVariants } from "./workflow-builder-screen.variants.js";

const WorkflowBuilderGrid = ({
  uid,
  state,
  actions,
  selectedNode,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useWorkflowBuilderState>;
  actions: ReturnType<typeof createWorkflowBuilderActions>;
  selectedNode?: WorkflowBuilderNode;
  formatValue?: (value: number) => string;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[900px]:grid-cols-[224px_minmax(0,1fr)_272px]">
    <BuilderPalettePane
      regionLabel={`${state.labels.paletteRegionLabel} (${uid})`}
      labels={state.labels}
      onAddKind={(kind) => actions.onAddNode(kind)}
    />
    <BuilderCanvasPane
      regionLabel={`${state.labels.canvasRegionLabel} (${uid})`}
      nodes={state.nodes}
      edges={state.edges}
      selectedNodeId={selectedNode?.id ?? ""}
      tracesById={state.tracesById}
      labels={state.labels}
      formatValue={formatValue}
      onSelectNode={state.setSelectedNodeId}
      onDropKind={(kind, pos) => actions.onAddNode(kind, pos)}
    />
    <BuilderInspectorPane
      regionLabel={`${state.labels.inspectorRegionLabel} (${uid})`}
      node={selectedNode}
      trace={selectedNode ? state.tracesById.get(selectedNode.id) : undefined}
      labels={state.labels}
      formatValue={formatValue}
      onUpdateNode={actions.onUpdateNode}
    />
  </div>
);

const WorkflowBuilderWorkspace = ({
  uid,
  state,
  actions,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useWorkflowBuilderState>;
  actions: ReturnType<typeof createWorkflowBuilderActions>;
  formatValue?: (value: number) => string;
}) => {
  const selectedNode =
    state.nodes.find((item) => item.id === state.selectedNodeId) ?? state.nodes[0];

  return (
    <>
      <BuilderTopBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        nodeCount={state.nodes.length}
        edgeCount={state.edges.length}
        runStatus={state.run.runStatus}
        totalDurationMs={state.totalDurationMs}
        hasTraces={state.run.traces.length > 0}
        labels={state.labels}
        formatValue={formatValue}
        onRunWorkflow={actions.onRunWorkflow}
        onResetRun={state.run.resetRun}
      />
      <BuilderTraceBar
        traces={state.run.traces}
        labels={state.labels}
        formatValue={formatValue}
        onSelectNode={state.setSelectedNodeId}
      />
      <WorkflowBuilderGrid
        uid={uid}
        state={state}
        actions={actions}
        selectedNode={selectedNode}
        formatValue={formatValue}
      />
    </>
  );
};

const wrapBuilderShell = <TSource,>(
  props: WorkflowBuilderScreenProps<TSource>,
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

export const WorkflowBuilderScreen = <TSource = WorkflowBuilderData,>(
  props: WorkflowBuilderScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useWorkflowBuilderState(props);
  const actions = createWorkflowBuilderActions(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripWorkflowBuilderProps(props)}
      data-slot="workflow-builder-screen"
      data-run-status={state.run.runStatus}
      className={cn(
        workflowBuilderRootVariants({ embedded: isEmbedded }),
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
        <WorkflowBuilderWorkspace
          uid={uid}
          state={state}
          actions={actions}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapBuilderShell(props, content);
};
