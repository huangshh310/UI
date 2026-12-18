"use client";

import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useEffect, useId, useRef, useState } from "react";
import { AgentCard, GraphColumn } from "./memory-graph.cards.js";
import {
  graphAnchor,
  graphNodes,
  useGraphActivity,
  type GraphView,
  type GraphPulse,
  type GraphNode,
} from "./memory-graph.model.js";
import { GraphPanel } from "./memory-graph.panel.js";
import { GraphPaths } from "./memory-graph.paths.js";
import type { MemoryGraphProps, Memory } from "./memory-graph.types.js";
import { graphCss, graphStyle } from "./memory-graph.variants.js";

function useSelection(graph: MemoryGraphProps) {
  const [view, setView] = useState<GraphView | null>(null);
  const anchor = view && graphAnchor(graph, view);
  const memory =
    view?.kind === "memory" ? graph.memories.find((item) => item.id === view.id) : undefined;
  if (view && !anchor) setView(null);
  const { onSelect } = graph;
  const previous = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (previous.current === memory?.id) return;
    previous.current = memory?.id;
    onSelect?.(memory ?? null);
  }, [memory, onSelect]);
  return { view, anchor, memory, select: setView };
}

function useAgentStatus(
  graph: MemoryGraphProps,
  using: Set<string>,
  recalling: Set<string>,
  pulse: GraphPulse,
) {
  const [finished, setFinished] = useState(0);
  const learning = pulse.learning && pulse.version !== finished;
  useEffect(() => {
    if (!learning) return;
    const timer = setTimeout(() => setFinished(pulse.version), 1800);
    return () => clearTimeout(timer);
  }, [learning, pulse.version]);
  if (learning) return "正在学习新记忆";
  if (using.size)
    return `正在使用${graph.tools
      .filter((t) => using.has(t.id))
      .map((t) => t.name)
      .join("、")}`;
  if (recalling.size) return `正在回忆 ${recalling.size} 条记忆`;
  return undefined;
}

interface GraphScene {
  prefix: string;
  graph: MemoryGraphProps;
  left: GraphNode[];
  right: GraphNode[];
  selected?: Memory;
  flash: GraphPulse;
  status?: string;
  using: Set<string>;
}

function GraphStage({ prefix, graph, left, right, selected, flash, status, using }: GraphScene) {
  const [hover, inspect] = useState<Memory>();
  const common = { prefix, now: graph.now, flash, inspect };
  return (
    <div data-mg-stage="" className={graphStyle.stage}>
      <GraphColumn {...common} nodes={left} side="memory" total={graph.memories.length} />
      <AgentCard prefix={prefix} graph={graph} status={status} using={using} />
      <GraphColumn {...common} nodes={right} side="tool" total={graph.tools.length} />
      <GraphPaths left={left} right={right} flash={flash} inspect={selected ?? hover} />
    </div>
  );
}

function GraphSurface({ graph }: { graph: MemoryGraphProps }) {
  const prefix = useId();
  const { activity, pulse } = useGraphActivity(graph);
  const status = useAgentStatus(graph, activity.using, activity.recalling, pulse);
  const left = graphNodes(graph, "memory", activity.recalling);
  const right = graphNodes(graph, "tool", activity.using);
  const { view, anchor, memory, select } = useSelection(graph);
  const resolve = (id?: string | null) => {
    if (id === "agent") return { kind: "agent" } as const;
    return [...left, ...right].find((n) => `${n.side}-${n.slot}` === id)?.view ?? null;
  };
  return (
    <Popover.Root
      open={Boolean(anchor)}
      triggerId={anchor && prefix + anchor}
      onOpenChange={(next, details) =>
        select(next ? resolve(details.trigger?.getAttribute("data-mg-id")) : null)
      }
    >
      <GraphStage
        prefix={prefix}
        graph={graph}
        selected={memory}
        left={left}
        right={right}
        flash={pulse}
        status={status}
        using={activity.using}
      />
      <output className="sr-only">{pulse.message}</output>
      {view && anchor && (
        <Popover.Portal>
          <Popover.Positioner sideOffset={6} collisionPadding={10} className="z-(--ui-z-popover)">
            <Popover.Popup
              className={graphStyle.panel}
              data-slot="memory-graph-panel"
              initialFocus={true}
            >
              <GraphPanel graph={graph} view={view} open={select} close={() => select(null)} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      )}
    </Popover.Root>
  );
}

function separateGraph({
  agent,
  memories,
  tools,
  title,
  now,
  formatDate,
  catalog,
  onAddTool,
  onAddFiles,
  onToggle,
  onSelect,
  onForget,
  using,
  recalling,
  ...props
}: MemoryGraphProps) {
  return {
    graph: {
      agent,
      memories,
      tools,
      title,
      now,
      formatDate,
      catalog,
      onAddTool,
      onAddFiles,
      onToggle,
      onSelect,
      onForget,
      using,
      recalling,
    },
    props,
  };
}

export function MemoryGraph(input: MemoryGraphProps) {
  const instance = useId();
  const { graph, props } = separateGraph(input);
  const { agent, memories, tools, title, now } = graph;
  const [clock, setClock] = useState(now);
  useEffect(() => {
    if (now !== undefined) return;
    const update = () => setClock(Date.now());
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [now]);
  const heading = title ?? `${agent.name}的记忆与工具`;
  graph.now = now ?? clock;
  return (
    <section
      aria-label={`${heading} ${instance}`}
      {...props}
      data-slot="memory-graph"
      className={cn(graphStyle.root, props.className)}
    >
      <style>{graphCss}</style>
      <div className="flex min-h-8 flex-wrap items-start justify-between gap-x-3 gap-y-1 pb-3">
        <span className="min-w-0 truncate font-medium" title={heading}>
          {heading}
        </span>
        <span className="flex gap-3 text-xs leading-[18px] text-muted-foreground">
          <span>{memories.length} 条记忆</span>
          <span>{tools.length} 个工具</span>
        </span>
      </div>
      <GraphSurface key={agent.id} graph={graph} />
    </section>
  );
}
