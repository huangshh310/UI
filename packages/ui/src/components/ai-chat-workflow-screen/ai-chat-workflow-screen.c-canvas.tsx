"use client";

/**
 * AiChatWorkflowScreen 右侧分步工作流画布面板。
 */
import { cn } from "@matt-ui/utils";
import { AlertTriangle, ArrowDown, GitBranch, Play, SlidersHorizontal, Zap } from "lucide-react";
import {
  formatWorkflowNumber,
  getWorkflowNodeKindLabel,
  getWorkflowStatusLabel,
  type ResolvedWorkflowNode,
  type WorkflowDerivedState,
} from "./ai-chat-workflow-screen.a-model.js";
import { WorkflowSamplesSection } from "./ai-chat-workflow-screen.b-samples.js";
import type { AiChatWorkflowLabels, AiWorkflowNodeKind } from "./ai-chat-workflow-screen.types.js";
import {
  aiChatWorkflowStatusVariants,
  workflowNodeCardClass,
  workflowScrollAreaClass,
} from "./ai-chat-workflow-screen.variants.js";

export interface WorkflowCanvasPaneProps {
  regionLabel: string;
  derived: WorkflowDerivedState;
  selectedNodeId: string;
  selectedSampleRowId: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
  onSelectSampleRow: (rowId: string) => void;
}

const NodeKindIcon = ({ kind }: { kind: AiWorkflowNodeKind }) => {
  if (kind === "trigger") return <Zap className="size-3.5 text-info" aria-hidden="true" />;
  if (kind === "condition") return <GitBranch className="size-3.5 text-info" aria-hidden="true" />;
  if (kind === "transform") {
    return <SlidersHorizontal className="size-3.5 text-info" aria-hidden="true" />;
  }
  return <Play className="size-3.5 text-info" aria-hidden="true" />;
};

interface WorkflowNodeCardProps {
  node: ResolvedWorkflowNode;
  index: number;
  selected: boolean;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelect: (id: string) => void;
}

const WorkflowNodeMeta = ({
  node,
  labels,
  formatValue,
}: Pick<WorkflowNodeCardProps, "node" | "labels" | "formatValue">) => (
  <div className="flex shrink-0 items-center gap-1.5">
    {node.latencyMs !== undefined && (
      <span className="font-mono text-[11px] text-muted-foreground">
        {labels.latencyUnit(formatWorkflowNumber(node.latencyMs, formatValue))}
      </span>
    )}
    <span className={aiChatWorkflowStatusVariants({ tone: node.effectiveStatus })}>
      {getWorkflowStatusLabel(node.effectiveStatus, labels)}
    </span>
  </div>
);

const WorkflowNodeCard = ({
  node,
  index,
  selected,
  labels,
  formatValue,
  onSelect,
}: WorkflowNodeCardProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="workflow-node-card"
    data-node-id={node.id}
    data-status={node.effectiveStatus}
    onClick={() => onSelect(node.id)}
    className={workflowNodeCardClass}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-secondary">
          <NodeKindIcon kind={node.kind} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatWorkflowNumber(index + 1, formatValue)}
            </span>
            <span className="truncate text-[13px] font-semibold text-foreground">{node.title}</span>
          </div>
          <p className="m-0 text-[11px] text-muted-foreground">
            {getWorkflowNodeKindLabel(node.kind, labels)}
            {node.connector ? ` · ${node.connector}` : ""}
          </p>
        </div>
      </div>
      <WorkflowNodeMeta node={node} labels={labels} formatValue={formatValue} />
    </div>
    {node.summary && <p className="m-0 text-xs text-muted-foreground">{node.summary}</p>}
    {node.fixId && !node.fixApplied && node.effectiveStatus !== "passed" && (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-warning">
        <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
        {labels.nodeHasFixHint}
      </span>
    )}
  </button>
);

const SelectedNodeInspector = ({
  node,
  labels,
}: {
  node?: ResolvedWorkflowNode;
  labels: AiChatWorkflowLabels;
}) => {
  if (!node?.configPairs?.length) return null;
  return (
    <div
      data-slot="workflow-node-inspector"
      className="rounded-xl border border-border bg-background p-3"
    >
      <p className="m-0 mb-2 text-[11px] font-semibold text-muted-foreground">
        {labels.selectedNodeLabel} · {node.title}
      </p>
      <dl className="m-0 grid grid-cols-2 gap-2">
        {node.configPairs.map((pair) => (
          <div key={pair.key} className="rounded-lg border border-border bg-card px-2.5 py-1.5">
            <dt className="text-[11px] text-muted-foreground">{pair.key}</dt>
            <dd className="m-0 mt-0.5 truncate font-mono text-xs text-foreground">{pair.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

interface WorkflowStepsSectionProps {
  nodes: readonly ResolvedWorkflowNode[];
  selectedNode?: ResolvedWorkflowNode;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}

const WorkflowStepsSection = ({
  nodes,
  selectedNode,
  labels,
  formatValue,
  onSelectNode,
}: WorkflowStepsSectionProps) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between gap-2">
      <h2 className="m-0 text-xs font-semibold text-foreground">{labels.workflowSectionTitle}</h2>
      <span className="text-[11px] text-muted-foreground">
        {labels.stepsCount(formatWorkflowNumber(nodes.length, formatValue))}
      </span>
    </div>
    <ol className="m-0 flex list-none flex-col p-0">
      {nodes.map((node, index) => (
        <li key={node.id} className="flex flex-col items-center">
          <WorkflowNodeCard
            node={node}
            index={index}
            selected={selectedNode?.id === node.id}
            labels={labels}
            formatValue={formatValue}
            onSelect={onSelectNode}
          />
          {index < nodes.length - 1 && (
            <div className="flex items-center gap-1.5 py-1.5 text-[11px] text-muted-foreground">
              <ArrowDown className="size-3.5" aria-hidden="true" />
              {node.edgeLabel && <span>{node.edgeLabel}</span>}
            </div>
          )}
        </li>
      ))}
    </ol>
    <SelectedNodeInspector node={selectedNode} labels={labels} />
  </div>
);

export const WorkflowCanvasPane = ({
  regionLabel,
  derived,
  selectedNodeId,
  selectedSampleRowId,
  labels,
  formatValue,
  onSelectNode,
  onSelectSampleRow,
}: WorkflowCanvasPaneProps) => {
  const selectedNode = derived.nodes.find((item) => item.id === selectedNodeId) ?? derived.nodes[0];

  return (
    <section
      aria-label={regionLabel}
      data-slot="workflow-canvas-pane"
      className="flex min-h-0 flex-col bg-card"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(workflowScrollAreaClass, "space-y-5 p-4")}
      >
        <WorkflowStepsSection
          nodes={derived.nodes}
          selectedNode={selectedNode}
          labels={labels}
          formatValue={formatValue}
          onSelectNode={onSelectNode}
        />
        <WorkflowSamplesSection
          derived={derived}
          selectedSampleRowId={selectedSampleRowId}
          labels={labels}
          formatValue={formatValue}
          onSelectSampleRow={onSelectSampleRow}
        />
      </div>
    </section>
  );
};
