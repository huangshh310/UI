"use client";

import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { AgentCard, GraphColumn } from "./memory-graph.cards.js";
import {
  graphAnchor,
  graphNodes,
  mergeMemoryGraphLabels,
  useGraphActivity,
  type GraphNode,
  type GraphPulse,
  type GraphRuntime,
  type GraphView,
} from "./memory-graph.model.js";
import { GraphPanel } from "./memory-graph.panel.js";
import { GraphPaths } from "./memory-graph.paths.js";
import type { Memory, MemoryGraphData, MemoryGraphProps } from "./memory-graph.types.js";
import { graphCss, graphStyle } from "./memory-graph.variants.js";

function nativeSectionProps<TSource>(props: MemoryGraphProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    using: _using,
    recalling: _recalling,
    title: _title,
    now: _now,
    formatDate: _formatDate,
    catalog: _catalog,
    selectedMemoryId: _selectedMemoryId,
    defaultSelectedMemoryId: _defaultSelectedMemoryId,
    labels: _labels,
    onSelect: _onSelect,
    onToggle: _onToggle,
    onForget: _onForget,
    onAddTool: _onAddTool,
    onAddFiles: _onAddFiles,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function resolveView(
  selectedMemoryId: string | null | undefined,
  innerView: GraphView | null,
): GraphView | null {
  if (selectedMemoryId === undefined) return innerView;
  if (selectedMemoryId !== null) return { kind: "memory", id: selectedMemoryId };
  return innerView?.kind === "memory" ? null : innerView;
}

function notifyControlledSelect(
  next: GraphView | null,
  memories: readonly Memory[],
  currentMemory: Memory | undefined,
  setInnerView: (view: GraphView | null) => void,
  onSelect: GraphRuntime["onSelect"],
) {
  if (next?.kind === "memory") {
    setInnerView(null);
    const target = memories.find((item) => item.id === next.id) ?? null;
    if (target?.id !== currentMemory?.id) onSelect?.(target);
    return;
  }
  setInnerView(next);
  if (currentMemory) onSelect?.(null);
}

function useSelection(graph: GraphRuntime) {
  const isControlled = graph.selectedMemoryId !== undefined;
  const [innerView, setInnerView] = useState<GraphView | null>(() =>
    graph.defaultSelectedMemoryId ? { kind: "memory", id: graph.defaultSelectedMemoryId } : null,
  );
  const view = resolveView(graph.selectedMemoryId, innerView);
  const anchor = view && graphAnchor(graph, view);
  const memory =
    view?.kind === "memory" ? graph.memories.find((item) => item.id === view.id) : undefined;
  if (!isControlled && view && !anchor) setInnerView(null);
  const { onSelect } = graph;
  const previous = useRef<string | undefined>(memory?.id);

  useEffect(() => {
    if (isControlled || previous.current === memory?.id) return;
    previous.current = memory?.id;
    onSelect?.(memory ?? null);
  }, [isControlled, memory, onSelect]);

  const select = (next: GraphView | null) => {
    if (!isControlled) setInnerView(next);
    else notifyControlledSelect(next, graph.memories, memory, setInnerView, onSelect);
  };

  return { view, anchor, memory, select };
}

function useAgentStatus(
  graph: GraphRuntime,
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
  if (learning) return graph.labels.learning;
  if (using.size) {
    const names = graph.tools
      .filter((t) => using.has(t.id))
      .map((t) => t.name)
      .join("、");
    return graph.labels.usingTools(names);
  }
  if (recalling.size) return graph.labels.recallingCount(recalling.size);
  return undefined;
}

interface GraphScene {
  prefix: string;
  graph: GraphRuntime;
  left: GraphNode[];
  right: GraphNode[];
  selected?: Memory;
  flash: GraphPulse;
  status?: string;
  using: Set<string>;
}

function GraphStage({ prefix, graph, left, right, selected, flash, status, using }: GraphScene) {
  const [hover, inspect] = useState<Memory>();
  const common = { prefix, now: graph.now, flash, labels: graph.labels, inspect };
  return (
    <div data-mg-stage="" className={graphStyle.stage}>
      <GraphColumn {...common} nodes={left} side="memory" total={graph.memories.length} />
      <AgentCard prefix={prefix} graph={graph} status={status} using={using} />
      <GraphColumn {...common} nodes={right} side="tool" total={graph.tools.length} />
      <GraphPaths left={left} right={right} flash={flash} inspect={selected ?? hover} />
    </div>
  );
}

function GraphSurface({ graph }: { graph: GraphRuntime }) {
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

function useLiveNow(now: number | undefined) {
  const [clock, setClock] = useState(now);
  useEffect(() => {
    if (now !== undefined) return;
    const update = () => setClock(Date.now());
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [now]);
  return now ?? clock;
}

function buildGraphRuntime<TSource>(
  input: MemoryGraphProps<TSource>,
  adapted: MemoryGraphData | undefined,
  liveNow: number | undefined,
  labels: GraphRuntime["labels"],
): GraphRuntime | undefined {
  if (!adapted) return undefined;
  return {
    ...adapted,
    using: input.using,
    recalling: input.recalling,
    title: input.title,
    now: liveNow,
    formatDate: input.formatDate,
    catalog: input.catalog,
    selectedMemoryId: input.selectedMemoryId,
    defaultSelectedMemoryId: input.defaultSelectedMemoryId,
    onSelect: input.onSelect,
    onToggle: input.onToggle,
    onForget: input.onForget,
    onAddTool: input.onAddTool,
    onAddFiles: input.onAddFiles,
    labels,
  };
}

export function MemoryGraph<TSource = MemoryGraphData>(input: MemoryGraphProps<TSource>) {
  const instance = useId();
  const adapted = useAdaptedData(input);
  const status = resolveDataStatus(input.status, adapted === undefined);
  const labels = useMemo(() => mergeMemoryGraphLabels(input.labels), [input.labels]);
  const liveNow = useLiveNow(input.now);
  const heading = input.title ?? (adapted ? labels.agentTitle(adapted.agent.name) : labels.title);
  const runtime = buildGraphRuntime(input, adapted, liveNow, labels);

  return (
    <section
      aria-label={`${heading} ${instance}`}
      aria-busy={status === "loading" || undefined}
      {...nativeSectionProps(input)}
      data-slot="memory-graph"
      data-status={status}
      className={cn(graphStyle.root, input.className)}
    >
      <style>{graphCss}</style>
      <div className="flex min-h-8 flex-wrap items-start justify-between gap-x-3 gap-y-1 pb-3">
        <span className="min-w-0 truncate font-medium" title={heading}>
          {heading}
        </span>
        {status === "success" && adapted && (
          <span className="flex gap-3 text-xs leading-[18px] text-muted-foreground">
            <span>{labels.memoryCount(adapted.memories.length)}</span>
            <span>{labels.toolCount(adapted.tools.length)}</span>
          </span>
        )}
      </div>
      <DataState
        status={status}
        error={input.error}
        onRetry={input.onRetry}
        loadingState={input.loadingState}
        emptyState={input.emptyState}
        errorState={input.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {runtime && <GraphSurface key={runtime.agent.id} graph={runtime} />}
      </DataState>
    </section>
  );
}
