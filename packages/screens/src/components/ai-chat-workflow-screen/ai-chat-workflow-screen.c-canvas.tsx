"use client";

/**
 * AiChatWorkflowScreen 右侧点阵工作流画布与顶部审批栏、缩放控制条。
 */
import { cn } from "@matt-ui/utils";
import { Maximize2, Minus, Play, Plus, RotateCcw, ShieldCheck, Workflow } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  getWorkflowEnvLabel,
  type ResolvedWorkflowNode,
  type WorkflowDerivedState,
} from "./ai-chat-workflow-screen.a-model.js";
import { WorkflowDockedLogsDrawer } from "./ai-chat-workflow-screen.b-samples.js";
import { WorkflowFlowNodeCard, WorkflowHorizontalEdge } from "./ai-chat-workflow-screen.c-nodes.js";
import type { AiChatWorkflowData, AiChatWorkflowLabels } from "./ai-chat-workflow-screen.types.js";
import {
  aiChatWorkflowStatusVariants,
  workflowCanvasControlButtonClass,
  workflowCanvasDotBgClass,
  workflowCanvasRunPillClass,
  workflowPrimaryButtonClass,
} from "./ai-chat-workflow-screen.variants.js";

export interface WorkflowCanvasPaneProps {
  regionLabel: string;
  model: AiChatWorkflowData;
  derived: WorkflowDerivedState;
  selectedNodeId: string;
  selectedSampleRowId: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
  onSelectSampleRow: (rowId: string) => void;
  onRunSampleTest: () => void;
  onApproveProduction: () => void;
}

const WorkflowCanvasHeader = (p: {
  model: AiChatWorkflowData;
  derived: WorkflowDerivedState;
  labels: AiChatWorkflowLabels;
  onApproveProduction: () => void;
}) => (
  <header
    data-slot="workflow-header"
    className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card/85 px-4 backdrop-blur-xs"
  >
    <div className="flex min-w-0 items-center gap-1.5 rounded-lg bg-card px-2 py-1 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Workflow className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="hidden text-[11.5px] text-muted-foreground @[600px]:inline">自动化 /</span>
      <h2 className="m-0 truncate text-[12px] font-medium text-foreground">{p.model.title}</h2>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className={aiChatWorkflowStatusVariants({ tone: p.derived.environment })}>
        {getWorkflowEnvLabel(p.derived.environment, p.labels)}
      </span>
      <button
        type="button"
        disabled={!p.derived.canApproveProduction || p.derived.isProductionApproved}
        onClick={p.onApproveProduction}
        className={workflowPrimaryButtonClass}
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        {p.derived.isProductionApproved ? p.labels.productionEnabled : p.labels.approveProduction}
      </button>
    </div>
  </header>
);

const clampZoom = (next: number) => Math.min(1.15, Math.max(0.75, Number(next.toFixed(2))));

const ZoomBtn = (p: { label: string; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-label={p.label}
    onClick={p.onClick}
    className={workflowCanvasControlButtonClass}
  >
    {p.children}
  </button>
);

const WorkflowCanvasControls = (p: {
  zoom: number;
  runLabel: string;
  onZoomChange: (next: number) => void;
  onRunSampleTest: () => void;
}) => (
  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
    <div
      role="toolbar"
      aria-label="画布缩放控制"
      className="pointer-events-auto inline-flex items-center gap-0.5 rounded-xl bg-card p-1 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)]"
    >
      <ZoomBtn label="缩小画布" onClick={() => p.onZoomChange(clampZoom(p.zoom - 0.1))}>
        <Minus className="size-3.5" aria-hidden="true" />
      </ZoomBtn>
      <ZoomBtn label="放大画布" onClick={() => p.onZoomChange(clampZoom(p.zoom + 0.1))}>
        <Plus className="size-3.5" aria-hidden="true" />
      </ZoomBtn>
      <ZoomBtn label="适应视图" onClick={() => p.onZoomChange(0.95)}>
        <Maximize2 className="size-3" aria-hidden="true" />
      </ZoomBtn>
      <ZoomBtn label="重置视图" onClick={() => p.onZoomChange(1)}>
        <RotateCcw className="size-3" aria-hidden="true" />
      </ZoomBtn>
    </div>
    <button type="button" onClick={p.onRunSampleTest} className={workflowCanvasRunPillClass}>
      <Play className="size-3 text-signal" aria-hidden="true" />
      {p.runLabel}
    </button>
    <div className="hidden w-[96px] @[520px]:block" aria-hidden="true" />
  </div>
);

const WorkflowNodeTrack = (p: {
  nodes: readonly ResolvedWorkflowNode[];
  selectedNodeId?: string;
  zoom: number;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="flex min-h-0 flex-1 items-center overflow-auto px-6 py-8 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <ol
      className="m-0 mx-auto flex w-fit list-none items-center p-0 transition-transform duration-(--ui-duration-fast)"
      style={{ transform: `scale(${p.zoom})` }}
    >
      {p.nodes.map((node, index) => (
        <li key={node.id} className="flex items-center">
          <WorkflowFlowNodeCard
            node={node}
            selected={p.selectedNodeId === node.id}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelect={p.onSelectNode}
          />
          {index < p.nodes.length - 1 && (
            <WorkflowHorizontalEdge
              label={node.edgeLabel}
              dashed={node.effectiveStatus === "failed" || node.effectiveStatus === "idle"}
            />
          )}
        </li>
      ))}
    </ol>
  </div>
);

export const WorkflowCanvasPane = (p: WorkflowCanvasPaneProps) => {
  const [zoom, setZoom] = useState(0.92);
  const selectedNode =
    p.derived.nodes.find((item) => item.id === p.selectedNodeId) ?? p.derived.nodes[0];

  return (
    <section
      aria-label={p.regionLabel}
      data-slot="workflow-canvas-pane"
      className="flex min-h-0 flex-col bg-background/55"
    >
      <div className={cn("relative flex min-h-0 flex-1 flex-col", workflowCanvasDotBgClass)}>
        <WorkflowCanvasHeader
          model={p.model}
          derived={p.derived}
          labels={p.labels}
          onApproveProduction={p.onApproveProduction}
        />
        <WorkflowNodeTrack
          nodes={p.derived.nodes}
          selectedNodeId={selectedNode?.id}
          zoom={zoom}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectNode={p.onSelectNode}
        />
        <WorkflowCanvasControls
          zoom={zoom}
          runLabel={p.labels.runSampleTest}
          onZoomChange={setZoom}
          onRunSampleTest={p.onRunSampleTest}
        />
      </div>
      <WorkflowDockedLogsDrawer
        derived={p.derived}
        selectedNode={selectedNode}
        selectedSampleRowId={p.selectedSampleRowId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectNode={p.onSelectNode}
        onSelectSampleRow={p.onSelectSampleRow}
      />
    </section>
  );
};
