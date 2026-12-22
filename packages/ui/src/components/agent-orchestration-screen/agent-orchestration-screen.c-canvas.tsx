"use client";

/**
 * AgentOrchestrationScreen 中央交互式多智能体树状编排画布（SVG 曲线连线 + 方向箭头 + 智能体卡片）。
 */
import { cn } from "@matt-ui/utils";
import { AlertTriangle, Bot, CheckCircle2, Clock, Loader2 } from "lucide-react";
import {
  computeOrchestrationBounds,
  computeOrchestrationTreeCurve,
  formatOrchestrationNumber,
  getOrchestrationStatusLabel,
  type PositionedOrchestrationAgent,
} from "./agent-orchestration-screen.a-model.js";
import type {
  AgentOrchestrationEdge,
  AgentOrchestrationLabels,
  AgentOrchestrationStatus,
} from "./agent-orchestration-screen.types.js";
import {
  agentOrchestrationNodeVariants,
  agentOrchestrationStatusBadgeVariants,
  orchestrationScrollAreaClass,
} from "./agent-orchestration-screen.variants.js";

export interface OrchestrationCanvasPaneProps {
  regionLabel: string;
  positioned: readonly PositionedOrchestrationAgent[];
  edges: readonly AgentOrchestrationEdge[];
  selectedAgentId: string;
  paused: boolean;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agentId: string) => void;
}

const resolveFlowStroke = (
  targetStatus: AgentOrchestrationStatus,
  paused: boolean,
): { stroke: string; strokeWidth: number; active: boolean } => {
  if (targetStatus === "failed") {
    return { stroke: "var(--ui-destructive)", strokeWidth: 2.25, active: true };
  }
  if (targetStatus === "running" && !paused) {
    return { stroke: "var(--ui-primary)", strokeWidth: 2.5, active: true };
  }
  if (targetStatus === "completed") {
    return { stroke: "var(--ui-success)", strokeWidth: 2, active: true };
  }
  return { stroke: "var(--ui-input)", strokeWidth: 1.75, active: false };
};

const OrchestrationStatusIcon = ({
  status,
  paused,
}: {
  status: AgentOrchestrationStatus;
  paused: boolean;
}) => {
  if (status === "running") {
    return (
      <Loader2
        className={cn(
          "size-3 shrink-0",
          paused ? undefined : "animate-spin motion-reduce:animate-none",
        )}
        aria-hidden="true"
      />
    );
  }
  if (status === "completed")
    return <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />;
  if (status === "failed") return <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />;
  return <Clock className="size-3 shrink-0" aria-hidden="true" />;
};

const OrchestrationTreeEdgesSvg = ({
  positioned,
  edges,
  width,
  height,
  paused,
}: {
  positioned: readonly PositionedOrchestrationAgent[];
  edges: readonly AgentOrchestrationEdge[];
  width: number;
  height: number;
  paused: boolean;
}) => {
  const byId = new Map(positioned.map((item) => [item.agent.id, item]));
  return (
    <svg
      width={width}
      height={height}
      aria-hidden="true"
      data-slot="agent-orchestration-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {edges.map((edge) => {
        const source = byId.get(edge.sourceId);
        const target = byId.get(edge.targetId);
        if (!source || !target) return null;
        const curve = computeOrchestrationTreeCurve(source, target);
        const style = resolveFlowStroke(target.agent.status, paused);
        return (
          <g key={edge.id} data-edge-active={style.active ? "true" : undefined}>
            <path
              d={curve.path}
              fill="none"
              stroke={style.stroke}
              strokeWidth={style.strokeWidth}
              strokeLinecap="round"
              strokeDasharray={target.agent.status === "waiting" ? "5 4" : undefined}
            />
            <circle cx={curve.startX} cy={curve.startY} r={3.5} fill={style.stroke} />
            <polygon points={curve.arrowPoints} fill={style.stroke} />
          </g>
        );
      })}
    </svg>
  );
};

const OrchestrationEdgeLabels = ({
  positioned,
  edges,
}: {
  positioned: readonly PositionedOrchestrationAgent[];
  edges: readonly AgentOrchestrationEdge[];
}) => {
  const byId = new Map(positioned.map((item) => [item.agent.id, item]));
  return (
    <>
      {edges.map((edge) => {
        if (!edge.label) return null;
        const source = byId.get(edge.sourceId);
        const target = byId.get(edge.targetId);
        if (!source || !target) return null;
        const curve = computeOrchestrationTreeCurve(source, target);
        return (
          <span
            key={`${edge.id}-label`}
            style={{ left: curve.midX, top: curve.midY }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-xs"
          >
            {edge.label}
          </span>
        );
      })}
    </>
  );
};

const OrchestrationNodeHeader = ({
  agent,
  paused,
  labels,
}: {
  agent: PositionedOrchestrationAgent["agent"];
  paused: boolean;
  labels: AgentOrchestrationLabels;
}) => (
  <div className="flex w-full items-center justify-between gap-1.5">
    <span className="inline-flex min-w-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
      <Bot className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <span className="truncate">{agent.role}</span>
    </span>
    <span className={agentOrchestrationStatusBadgeVariants({ status: agent.status })}>
      <OrchestrationStatusIcon status={agent.status} paused={paused} />
      {getOrchestrationStatusLabel(agent.status, labels)}
    </span>
  </div>
);

const OrchestrationNodeCard = ({
  item,
  selected,
  paused,
  labels,
  formatValue,
  onSelectAgent,
}: {
  item: PositionedOrchestrationAgent;
  selected: boolean;
  paused: boolean;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agentId: string) => void;
}) => {
  const { agent } = item;
  const completedSubtasks = agent.subtasks.filter((task) => task.status === "completed").length;
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-slot="agent-orchestration-node"
      data-agent-id={agent.id}
      data-status={agent.status}
      onClick={() => onSelectAgent(agent.id)}
      style={{ left: item.x, top: item.y }}
      className={cn("absolute", agentOrchestrationNodeVariants({ selected, status: agent.status }))}
    >
      <OrchestrationNodeHeader agent={agent} paused={paused} labels={labels} />
      <div className="min-w-0">
        <span className="block truncate text-xs font-semibold text-foreground">{agent.name}</span>
        {agent.currentTask && (
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
            {agent.currentTask}
          </span>
        )}
      </div>
      <div className="flex w-full items-center justify-between gap-2 text-[10px] text-muted-foreground">
        <span className="truncate font-mono">{agent.model}</span>
        <span className="shrink-0 font-mono">
          {labels.subtasksRatio(
            formatOrchestrationNumber(completedSubtasks, formatValue),
            formatOrchestrationNumber(agent.subtasks.length, formatValue),
          )}
        </span>
      </div>
    </button>
  );
};

export const OrchestrationCanvasPane = (props: OrchestrationCanvasPaneProps) => {
  const bounds = computeOrchestrationBounds(props.positioned);
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-orchestration-canvas"
      className="relative flex min-h-0 flex-1 flex-col bg-background"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={orchestrationScrollAreaClass}
      >
        <div
          className="relative"
          style={{
            width: bounds.width,
            height: bounds.height,
            backgroundImage: "radial-gradient(circle, var(--ui-border) 1.5px, transparent 1.5px)",
            backgroundSize: "20px 20px",
          }}
        >
          <OrchestrationTreeEdgesSvg
            positioned={props.positioned}
            edges={props.edges}
            width={bounds.width}
            height={bounds.height}
            paused={props.paused}
          />
          <OrchestrationEdgeLabels positioned={props.positioned} edges={props.edges} />
          {props.positioned.map((item) => (
            <OrchestrationNodeCard
              key={item.agent.id}
              item={item}
              selected={item.agent.id === props.selectedAgentId}
              paused={props.paused}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelectAgent={props.onSelectAgent}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
