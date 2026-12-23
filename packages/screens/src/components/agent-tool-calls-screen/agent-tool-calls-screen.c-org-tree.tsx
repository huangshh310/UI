"use client";

/**
 * AgentToolCallsScreen 上方组织架构树：中心智能体节点、SVG 连接线与挂接工具节点卡片。
 */
import { cn } from "@matt-ui/utils";
import { AlertTriangle, Bot, CheckCircle2, Loader2, Pause, Play, Wrench, Zap } from "lucide-react";
import {
  computeToolConnectorPath,
  computeToolOrgLayout,
  formatToolNumber,
  getToolNodeStatusLabel,
  TOOL_AGENT_HEIGHT,
  TOOL_AGENT_WIDTH,
} from "./agent-tool-calls-screen.a-model.js";
import type {
  AgentToolCentralAgent,
  AgentToolCallsLabels,
  AgentToolNode,
  AgentToolNodeStatus,
} from "./agent-tool-calls-screen.types.js";
import {
  agentToolNodeCardVariants,
  agentToolStatusBadgeVariants,
  toolCallsScrollAreaClass,
  toolResolveButtonClass,
  toolToggleButtonClass,
} from "./agent-tool-calls-screen.variants.js";

export interface ToolOrgTreePaneProps {
  regionLabel: string;
  agent: AgentToolCentralAgent;
  tools: readonly AgentToolNode[];
  filteredToolId: string;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onToggleFilterTool: (toolId: string) => void;
  onToggleTool: (tool: AgentToolNode) => void;
  onResolveFailure: (toolId: string) => void;
}

const resolveToolEdgeStroke = (
  status: AgentToolNodeStatus,
): { stroke: string; strokeWidth: number; dashed: boolean } => {
  if (status === "calling") return { stroke: "var(--ui-signal)", strokeWidth: 2, dashed: false };
  if (status === "failed") {
    return { stroke: "var(--ui-destructive)", strokeWidth: 1.75, dashed: false };
  }
  if (status === "paused") return { stroke: "var(--ui-border)", strokeWidth: 1.5, dashed: true };
  return { stroke: "var(--ui-success)", strokeWidth: 1.5, dashed: false };
};

const ToolStatusIcon = ({ status }: { status: AgentToolNodeStatus }) => {
  if (status === "calling") {
    return (
      <Loader2
        className="size-3 shrink-0 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  if (status === "failed") return <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />;
  if (status === "paused") return <Pause className="size-3 shrink-0" aria-hidden="true" />;
  return <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />;
};

const ToolOrgConnectorsSvg = ({ layout }: { layout: ReturnType<typeof computeToolOrgLayout> }) => (
  <svg
    width={layout.width}
    height={layout.height}
    aria-hidden="true"
    data-slot="agent-tool-org-edges"
    className="pointer-events-none absolute inset-0 overflow-visible"
  >
    {layout.toolPositions.map(({ tool, x, y }) => {
      const geo = computeToolConnectorPath(layout.agentX, layout.agentY, x, y);
      const style = resolveToolEdgeStroke(tool.status);
      return (
        <g key={tool.id} data-edge-status={tool.status}>
          <path
            d={geo.path}
            fill="none"
            stroke={style.stroke}
            strokeWidth={style.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={style.dashed ? "5 4" : undefined}
          />
          <circle cx={geo.startX} cy={geo.startY} r={3.5} fill={style.stroke} />
          <circle cx={geo.endX} cy={geo.endY} r={3.5} fill={style.stroke} />
        </g>
      );
    })}
  </svg>
);

const CentralAgentCard = ({
  agent,
  x,
  y,
}: {
  agent: AgentToolCentralAgent;
  x: number;
  y: number;
}) => (
  <div
    data-slot="agent-tool-central-agent"
    style={{ left: x, top: y, width: TOOL_AGENT_WIDTH, height: TOOL_AGENT_HEIGHT }}
    className="box-border absolute flex items-center gap-2.5 rounded-xl border-0 bg-card px-3.5 py-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-info/12 text-info">
      <Bot className="size-4" aria-hidden="true" />
    </span>
    <div className="min-w-0 flex-1">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-semibold text-foreground">{agent.name}</span>
        <span className="shrink-0 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          {agent.model}
        </span>
      </div>
      <p className="m-0 mt-0.5 truncate text-[11px] text-muted-foreground">
        {agent.role}
        {agent.description ? ` · ${agent.description}` : ""}
      </p>
    </div>
  </div>
);

const ToolNodeHeader = ({
  tool,
  filtered,
  labels,
  onToggleFilterTool,
}: {
  tool: AgentToolNode;
  filtered: boolean;
  labels: AgentToolCallsLabels;
  onToggleFilterTool: (toolId: string) => void;
}) => (
  <div className="flex items-start justify-between gap-1.5">
    <button
      type="button"
      aria-pressed={filtered}
      aria-label={labels.filterByToolLabel(tool.name)}
      onClick={() => onToggleFilterTool(tool.id)}
      className="box-border flex min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Wrench className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <span className="truncate text-xs font-semibold text-foreground">{tool.name}</span>
    </button>
    <span className={agentToolStatusBadgeVariants({ status: tool.status })}>
      <ToolStatusIcon status={tool.status} />
      {getToolNodeStatusLabel(tool.status, labels)}
    </span>
  </div>
);

const ToolNodeActions = ({
  tool,
  labels,
  onToggleTool,
  onResolveFailure,
}: {
  tool: AgentToolNode;
  labels: AgentToolCallsLabels;
  onToggleTool: (tool: AgentToolNode) => void;
  onResolveFailure: (toolId: string) => void;
}) => {
  const isPaused = tool.status === "paused";
  return (
    <div className="flex items-center justify-between gap-1.5">
      <button
        type="button"
        data-slot="agent-tool-toggle"
        onClick={() => onToggleTool(tool)}
        className={toolToggleButtonClass}
      >
        {isPaused ? (
          <Play className="size-3" aria-hidden="true" />
        ) : (
          <Pause className="size-3" aria-hidden="true" />
        )}
        {isPaused ? labels.connectToolAction : labels.pauseToolAction}
      </button>
      {tool.status === "failed" && (
        <button
          type="button"
          data-slot="agent-tool-resolve"
          onClick={() => onResolveFailure(tool.id)}
          className={toolResolveButtonClass}
        >
          <Zap className="size-3" aria-hidden="true" />
          {labels.resolveFailureAction}
        </button>
      )}
    </div>
  );
};

interface ToolNodeCardProps {
  tool: AgentToolNode;
  x: number;
  y: number;
  filtered: boolean;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onToggleFilterTool: (toolId: string) => void;
  onToggleTool: (tool: AgentToolNode) => void;
  onResolveFailure: (toolId: string) => void;
}

const ToolNodeCard = (props: ToolNodeCardProps) => {
  const { tool, labels, formatValue } = props;
  return (
    <article
      data-slot="agent-tool-node"
      data-tool-id={tool.id}
      data-status={tool.status}
      style={{ left: props.x, top: props.y }}
      className={cn(
        "absolute",
        agentToolNodeCardVariants({ status: tool.status, filtered: props.filtered }),
      )}
    >
      <ToolNodeHeader
        tool={tool}
        filtered={props.filtered}
        labels={labels}
        onToggleFilterTool={props.onToggleFilterTool}
      />
      <div className="min-w-0">
        <p className="m-0 truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {tool.category} ·{" "}
          {labels.toolCallsCountLabel(formatToolNumber(tool.callsCount, formatValue))}
          {tool.avgLatencyMs !== undefined
            ? ` · ${labels.durationLabel(formatToolNumber(tool.avgLatencyMs, formatValue))}`
            : ""}
        </p>
        {tool.status === "failed" && tool.errorMessage && (
          <p className="m-0 mt-1 truncate text-[11px] font-medium text-destructive">
            {tool.errorMessage}
          </p>
        )}
      </div>
      <ToolNodeActions
        tool={tool}
        labels={labels}
        onToggleTool={props.onToggleTool}
        onResolveFailure={props.onResolveFailure}
      />
    </article>
  );
};

export const ToolOrgTreePane = (props: ToolOrgTreePaneProps) => {
  const layout = computeToolOrgLayout(props.tools);
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-tool-org-tree"
      className="flex h-[304px] shrink-0 flex-col border-b border-border/60 bg-card"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={toolCallsScrollAreaClass}
      >
        <div
          className="relative mx-auto"
          style={{
            width: layout.width,
            height: layout.height,
            backgroundImage: "radial-gradient(circle, var(--ui-border) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        >
          <ToolOrgConnectorsSvg layout={layout} />
          <CentralAgentCard agent={props.agent} x={layout.agentX} y={layout.agentY} />
          {layout.toolPositions.map(({ tool, x, y }) => (
            <ToolNodeCard
              key={tool.id}
              tool={tool}
              x={x}
              y={y}
              filtered={props.filteredToolId === tool.id}
              labels={props.labels}
              formatValue={props.formatValue}
              onToggleFilterTool={props.onToggleFilterTool}
              onToggleTool={props.onToggleTool}
              onResolveFailure={props.onResolveFailure}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
