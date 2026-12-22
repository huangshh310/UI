"use client";

/**
 * WorkflowBuilderScreen 中央 SVG 贝塞尔曲线连接节点画布。
 */
import { CheckCircle2, Loader2 } from "lucide-react";
import { useState, type DragEvent } from "react";
import {
  BUILDER_NODE_KINDS,
  computeBuilderBezier,
  computeBuilderCanvasBounds,
  formatBuilderNumber,
  getBuilderKindLabel,
} from "./workflow-builder-screen.a-model.js";
import { BuilderNodeKindIcon } from "./workflow-builder-screen.b-palette.js";
import type {
  WorkflowBuilderEdge,
  WorkflowBuilderLabels,
  WorkflowBuilderNode,
  WorkflowBuilderNodeKind,
  WorkflowBuilderStepTrace,
} from "./workflow-builder-screen.types.js";
import {
  builderScrollAreaClass,
  workflowBuilderCanvasNodeVariants,
  workflowBuilderKindBadgeVariants,
} from "./workflow-builder-screen.variants.js";

export interface BuilderCanvasPaneProps {
  regionLabel: string;
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
  selectedNodeId: string;
  tracesById: ReadonlyMap<string, WorkflowBuilderStepTrace>;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
  onDropKind: (kind: WorkflowBuilderNodeKind, position: { x: number; y: number }) => void;
}

const resolveEdgeStroke = (
  sourceStatus?: WorkflowBuilderStepTrace["status"],
  targetStatus?: WorkflowBuilderStepTrace["status"],
): { stroke: string; strokeWidth: number; active: boolean } => {
  if (targetStatus === "running") {
    return { stroke: "var(--ui-primary)", strokeWidth: 2.5, active: true };
  }
  if (sourceStatus === "completed" && targetStatus === "completed") {
    return { stroke: "var(--ui-success)", strokeWidth: 2.25, active: true };
  }
  if (sourceStatus === "completed" || sourceStatus === "running") {
    return { stroke: "var(--ui-primary)", strokeWidth: 2, active: true };
  }
  return { stroke: "var(--ui-input)", strokeWidth: 1.75, active: false };
};

const BuilderEdgesSvg = ({
  nodes,
  edges,
  width,
  height,
  tracesById,
}: {
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
  width: number;
  height: number;
  tracesById: ReadonlyMap<string, WorkflowBuilderStepTrace>;
}) => {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  return (
    <svg
      width={width}
      height={height}
      aria-hidden="true"
      data-slot="workflow-builder-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {edges.map((edge) => {
        const source = nodeMap.get(edge.sourceId);
        const target = nodeMap.get(edge.targetId);
        if (!source || !target) return null;
        const geo = computeBuilderBezier(source, target);
        const style = resolveEdgeStroke(
          tracesById.get(source.id)?.status,
          tracesById.get(target.id)?.status,
        );
        return (
          <g key={edge.id} data-edge-active={style.active ? "true" : undefined}>
            <path
              d={geo.path}
              fill="none"
              stroke={style.stroke}
              strokeWidth={style.strokeWidth}
              strokeLinecap="round"
            />
            <circle cx={geo.startX} cy={geo.startY} r={3.5} fill={style.stroke} />
            <circle cx={geo.endX} cy={geo.endY} r={3.5} fill={style.stroke} />
          </g>
        );
      })}
    </svg>
  );
};

const BuilderEdgeLabels = ({
  nodes,
  edges,
}: {
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
}) => {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  return (
    <>
      {edges.map((edge) => {
        if (!edge.label) return null;
        const source = nodeMap.get(edge.sourceId);
        const target = nodeMap.get(edge.targetId);
        if (!source || !target) return null;
        const geo = computeBuilderBezier(source, target);
        return (
          <span
            key={`${edge.id}-label`}
            style={{ left: geo.midX, top: geo.midY }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-xs"
          >
            {edge.label}
          </span>
        );
      })}
    </>
  );
};

const BuilderNodeStatusBadge = ({
  trace,
  labels,
  formatValue,
}: {
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
}) => {
  if (trace?.status === "running") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-info">
        <Loader2 className="size-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        {labels.stepStatusRunning}
      </span>
    );
  }
  if (trace?.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-success">
        <CheckCircle2 className="size-3" aria-hidden="true" />
        {labels.stepDurationLabel(formatBuilderNumber(trace.durationMs, formatValue))}
      </span>
    );
  }
  return null;
};

const BuilderCanvasNodeCard = ({
  node,
  selected,
  trace,
  labels,
  formatValue,
  onSelect,
}: {
  node: WorkflowBuilderNode;
  selected: boolean;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelect: (nodeId: string) => void;
}) => {
  const stepStatus = trace?.status ?? "idle";
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-slot="workflow-canvas-node"
      data-node-id={node.id}
      data-step-status={stepStatus}
      onClick={() => onSelect(node.id)}
      style={{ left: node.x, top: node.y }}
      className={`absolute ${workflowBuilderCanvasNodeVariants({ selected, stepStatus })}`}
    >
      <div className="flex w-full items-center justify-between gap-1.5">
        <span className={workflowBuilderKindBadgeVariants({ kind: node.kind })}>
          <BuilderNodeKindIcon kind={node.kind} />
          {getBuilderKindLabel(node.kind, labels)}
        </span>
        <BuilderNodeStatusBadge trace={trace} labels={labels} formatValue={formatValue} />
      </div>
      <div className="min-w-0">
        <span className="block truncate text-xs font-semibold text-foreground">{node.name}</span>
        {node.description && (
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
            {node.description}
          </span>
        )}
      </div>
    </button>
  );
};

const isBuilderNodeKind = (value: string): value is WorkflowBuilderNodeKind =>
  BUILDER_NODE_KINDS.some((kind) => kind === value);

const BuilderCanvasStage = ({
  nodes,
  edges,
  selectedNodeId,
  tracesById,
  labels,
  formatValue,
  onSelectNode,
}: Omit<BuilderCanvasPaneProps, "regionLabel" | "onDropKind">) => {
  const bounds = computeBuilderCanvasBounds(nodes);
  return (
    <div
      className="relative"
      style={{
        width: bounds.width,
        height: bounds.height,
        backgroundImage: "radial-gradient(circle, var(--ui-border) 1.5px, transparent 1.5px)",
        backgroundSize: "20px 20px",
      }}
    >
      <BuilderEdgesSvg
        nodes={nodes}
        edges={edges}
        width={bounds.width}
        height={bounds.height}
        tracesById={tracesById}
      />
      <BuilderEdgeLabels nodes={nodes} edges={edges} />
      {nodes.map((node) => (
        <BuilderCanvasNodeCard
          key={node.id}
          node={node}
          selected={node.id === selectedNodeId}
          trace={tracesById.get(node.id)}
          labels={labels}
          formatValue={formatValue}
          onSelect={onSelectNode}
        />
      ))}
    </div>
  );
};

export const BuilderCanvasPane = (props: BuilderCanvasPaneProps) => {
  const [dropActive, setDropActive] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    if (!dropActive) setDropActive(true);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDropActive(false);
    const kind = event.dataTransfer.getData("application/x-matt-workflow-kind");
    if (!isBuilderNodeKind(kind)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    props.onDropKind(kind, {
      x: event.clientX - rect.left + event.currentTarget.scrollLeft - 108,
      y: event.clientY - rect.top + event.currentTarget.scrollTop - 44,
    });
  };

  return (
    <section
      aria-label={props.regionLabel}
      data-slot="workflow-builder-canvas"
      data-drop-active={dropActive ? "true" : undefined}
      className="relative flex min-h-0 flex-1 flex-col bg-background"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onDragOver={handleDragOver}
        onDragLeave={() => setDropActive(false)}
        onDrop={handleDrop}
        className={builderScrollAreaClass}
      >
        <BuilderCanvasStage
          nodes={props.nodes}
          edges={props.edges}
          selectedNodeId={props.selectedNodeId}
          tracesById={props.tracesById}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectNode={props.onSelectNode}
        />
      </div>
    </section>
  );
};
