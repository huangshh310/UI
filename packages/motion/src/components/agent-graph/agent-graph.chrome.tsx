import { cn } from "@matt-ui/utils";
import { Waypoints } from "lucide-react";
import type { ReactNode } from "react";
import { graphStateLabel, type GraphModel } from "./agent-graph.model.js";
import type { GraphInteraction } from "./agent-graph.nodes.js";
import type { AgentGraphLabels, GraphNode } from "./agent-graph.types.js";
import { graphButton, graphLegendTones, graphStates } from "./agent-graph.variants.js";

export interface GraphViewProps {
  nodes: readonly GraphNode[];
  ui: GraphInteraction;
  model: GraphModel;
  format: (n: number) => string;
  labels: AgentGraphLabels;
}

function Notices({
  nodes,
  ui,
  labels,
}: {
  nodes: readonly GraphNode[];
  ui: GraphInteraction;
  labels: AgentGraphLabels;
}) {
  const urgent = nodes.filter((n) => n.status === "waiting" || n.status === "error");
  return (
    <span aria-live="polite" className="flex flex-wrap gap-1">
      {urgent.map((node) => {
        const statusKey = node.status!;
        const status = graphStates[statusKey];
        const statusText = graphStateLabel(statusKey, labels);
        const Icon = status.icon!;
        return (
          <button
            key={node.id}
            type="button"
            className={cn(
              graphButton,
              "bg-card px-1.5 py-0.5 shadow-xs hover:bg-muted",
              status.tone,
            )}
            onClick={() => ui.choose(ui.selected === node.id ? null : node)}
          >
            <span className="sr-only">{labels.noticeLabel(statusText, node.name)}</span>
            <Icon aria-hidden size={12} />
            <span aria-hidden="true">{statusText}</span>
          </button>
        );
      })}
    </span>
  );
}

export function GraphBar({
  nodes,
  ui,
  model,
  format,
  labels,
  titleId,
  title,
  showStats,
}: GraphViewProps & { titleId: string; title: ReactNode; showStats: boolean }) {
  const agents = nodes.filter((n) => n.kind === "agent").length;
  const tools = nodes.filter((n) => n.kind === "tool").length;
  const cost = nodes.reduce((sum, n) => sum + (n.cost ?? 0), 0);
  return (
    <div
      data-slot="agent-graph-header"
      className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5"
    >
      <span
        id={titleId}
        className="inline-flex items-center gap-2 text-[13px] leading-5 font-medium"
      >
        <Waypoints aria-hidden size={14} className="text-(--graph-blue)" />
        {title}
      </span>
      {showStats && (
        <>
          <Notices nodes={nodes} ui={ui} labels={labels} />
          <span className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums text-muted-foreground">
            <span>{labels.agentCount(agents)}</span>
            <span>{labels.toolCount(tools)}</span>
            <span>{labels.callsPerMinute(model.total)}</span>
            <span className="font-medium text-foreground">{format(cost)}</span>
          </span>
        </>
      )}
    </div>
  );
}

export function GraphLegend({ labels }: { labels: AgentGraphLabels }) {
  return (
    <div
      data-slot="agent-graph-legend"
      className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-1 py-2 text-[11px] text-muted-foreground"
    >
      {graphLegendTones.map(([key, tone]) => (
        <span key={key} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn(
              "h-0.5 w-4 rounded-full bg-linear-to-r from-transparent to-current",
              tone,
            )}
          />
          {labels[key]}
        </span>
      ))}
    </div>
  );
}
