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
    return { stroke: "var(--ui-signal)", strokeWidth: 2, active: true };
  }
  if (sourceStatus === "completed" && targetStatus === "completed") {
    return { stroke: "var(--ui-success)", strokeWidth: 2, active: true };
  }
  if (sourceStatus === "completed" || sourceStatus === "running") {
    return { stroke: "var(--ui-signal)", strokeWidth: 2, active: true };
  }
  return { stroke: "var(--ui-border)", strokeWidth: 1.5, active: false };
};

const BuilderEdgeItem = (p: {
  source: WorkflowBuilderNode;
  target: WorkflowBuilderNode;
  tracesById: ReadonlyMap<string, WorkflowBuilderStepTrace>;
}) => {
  const geo = computeBuilderBezier(p.source, p.target);
  const style = resolveEdgeStroke(
    p.tracesById.get(p.source.id)?.status,
    p.tracesById.get(p.target.id)?.status,
  );
  const anchorProps = { r: 3, fill: "var(--ui-card)", stroke: style.stroke, strokeWidth: 1.5 };
  return (
    <g data-edge-active={style.active ? "true" : undefined}>
      <path
        d={geo.path}
        fill="none"
        stroke={style.stroke}
        strokeWidth={style.strokeWidth}
        strokeLinecap="round"
      />
      <circle cx={geo.startX} cy={geo.startY} {...anchorProps} />
      <circle cx={geo.endX} cy={geo.endY} {...anchorProps} />
    </g>
  );
};

const BuilderEdgesSvg = (p: {
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
  width: number;
  height: number;
  tracesById: ReadonlyMap<string, WorkflowBuilderStepTrace>;
}) => {
  const nodeMap = new Map(p.nodes.map((node) => [node.id, node]));
  return (
    <svg
      width={p.width}
      height={p.height}
      aria-hidden="true"
      data-slot="workflow-builder-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {p.edges.map((edge) => {
        const source = nodeMap.get(edge.sourceId);
        const target = nodeMap.get(edge.targetId);
        if (!source || !target) return null;
        return (
          <BuilderEdgeItem
            key={edge.id}
            source={source}
            target={target}
            tracesById={p.tracesById}
          />
        );
      })}
    </svg>
  );
};

const BuilderEdgeLabels = (p: {
  nodes: readonly WorkflowBuilderNode[];
  edges: readonly WorkflowBuilderEdge[];
}) => {
  const nodeMap = new Map(p.nodes.map((node) => [node.id, node]));
  return (
    <>
      {p.edges.map((edge) => {
        if (!edge.label) return null;
        const source = nodeMap.get(edge.sourceId);
        const target = nodeMap.get(edge.targetId);
        if (!source || !target) return null;
        const geo = computeBuilderBezier(source, target);
        return (
          <span
            key={`${edge.id}-label`}
            style={{ left: geo.midX, top: geo.midY }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
          >
            {edge.label}
          </span>
        );
      })}
    </>
  );
};

const BuilderNodeStatusBadge = (p: {
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
}) => {
  if (p.trace?.status === "running") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-signal">
        <Loader2 className="size-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        {p.labels.stepStatusRunning}
      </span>
    );
  }
  if (p.trace?.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-success tabular-nums">
        <CheckCircle2 className="size-3" aria-hidden="true" />
        {p.labels.stepDurationLabel(formatBuilderNumber(p.trace.durationMs, p.formatValue))}
      </span>
    );
  }
  return null;
};

const BuilderCanvasNodeCard = (p: {
  node: WorkflowBuilderNode;
  selected: boolean;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelect: (nodeId: string) => void;
}) => {
  const stepStatus = p.trace?.status ?? "idle";
  return (
    <button
      type="button"
      aria-pressed={p.selected}
      data-slot="workflow-canvas-node"
      data-node-id={p.node.id}
      data-step-status={stepStatus}
      onClick={() => p.onSelect(p.node.id)}
      style={{ left: p.node.x, top: p.node.y }}
      className={`absolute ${workflowBuilderCanvasNodeVariants({ selected: p.selected, stepStatus })}`}
    >
      <div className="flex w-full items-center justify-between gap-1.5">
        <span className={workflowBuilderKindBadgeVariants({ kind: p.node.kind })}>
          <BuilderNodeKindIcon kind={p.node.kind} />
          {getBuilderKindLabel(p.node.kind, p.labels)}
        </span>
        <BuilderNodeStatusBadge trace={p.trace} labels={p.labels} formatValue={p.formatValue} />
      </div>
      <div className="min-w-0">
        <span className="block truncate text-[12px] font-semibold text-foreground">
          {p.node.name}
        </span>
        {p.node.description && (
          <span className="mt-0.5 block truncate text-[10.5px] text-muted-foreground">
            {p.node.description}
          </span>
        )}
      </div>
    </button>
  );
};

const isBuilderNodeKind = (value: string): value is WorkflowBuilderNodeKind =>
  BUILDER_NODE_KINDS.some((kind) => kind === value);

const BuilderCanvasStage = (p: Omit<BuilderCanvasPaneProps, "regionLabel" | "onDropKind">) => {
  const bounds = computeBuilderCanvasBounds(p.nodes);
  return (
    <div
      className="relative"
      style={{
        width: bounds.width,
        height: bounds.height,
        backgroundImage:
          "radial-gradient(circle, color-mix(in srgb, var(--ui-border) 85%, transparent) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <BuilderEdgesSvg
        nodes={p.nodes}
        edges={p.edges}
        width={bounds.width}
        height={bounds.height}
        tracesById={p.tracesById}
      />
      <BuilderEdgeLabels nodes={p.nodes} edges={p.edges} />
      {p.nodes.map((node) => (
        <BuilderCanvasNodeCard
          key={node.id}
          node={node}
          selected={node.id === p.selectedNodeId}
          trace={p.tracesById.get(node.id)}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelect={p.onSelectNode}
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
      className="relative flex min-h-0 flex-1 flex-col bg-background/60"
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
