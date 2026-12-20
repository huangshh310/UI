"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { GraphBar, GraphLegend, type GraphViewProps } from "./agent-graph.chrome.js";
import { GraphDetail } from "./agent-graph.detail.js";
import { graphLayout } from "./agent-graph.layout.js";
import { GraphLinks } from "./agent-graph.links.js";
import {
  DEFAULT_AGENT_GRAPH_LABELS,
  formatGraphValue,
  graphModel,
  type GraphModel,
} from "./agent-graph.model.js";
import { GraphDescription, GraphNodes, type GraphInteraction } from "./agent-graph.nodes.js";
import type {
  AgentGraphBaseProps,
  AgentGraphData,
  AgentGraphProps,
  GraphCall,
  GraphEdge,
  GraphNode,
} from "./agent-graph.types.js";
import { graphRoot } from "./agent-graph.variants.js";

const NO_NODES: readonly GraphNode[] = [];
const NO_CALLS: readonly GraphCall[] = [];
const NO_EDGES: readonly GraphEdge[] = [];

function nativeSectionProps<TSource>(props: AgentGraphProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    height: _height,
    now: _now,
    heatWindow: _heatWindow,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onSelect: _onSelect,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useGraphSize(fixed: number | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(756);
  const [reduced, setReduced] = useState(true);
  useLayoutEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media?.matches ?? false);
    update();
    media?.addEventListener("change", update);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(([entry]) => {
            if (entry?.contentRect.width) setWidth(entry.contentRect.width);
          });
    if (ref.current) observer?.observe(ref.current);
    return () => {
      observer?.disconnect();
      media?.removeEventListener("change", update);
    };
  }, []);
  const small = width < 520;
  const height =
    fixed ?? (small ? Math.max(385, width * 1.2) : Math.min(520, Math.max(360, width * 0.6)));
  return { ref, width, height, small, reduced };
}

function useGraphClock(now: number | undefined, active: boolean) {
  const [clock, setClock] = useState(0);
  useEffect(() => {
    if (now !== undefined || !active) return;
    const tick = () => setClock(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [now, active]);
  return now ?? clock;
}

function useGraphDismiss(
  selected: string | null,
  buttons: Map<string, HTMLButtonElement>,
  clear: () => void,
) {
  useEffect(() => {
    if (selected === null) return;
    const root = buttons.get(selected)?.closest("[data-slot=agent-graph]");
    function dismiss(event: PointerEvent) {
      if (
        event.target instanceof Element &&
        root?.contains(event.target) &&
        event.target.closest("button,dialog")
      )
        return;
      clear();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      buttons.get(selected!)?.focus({ preventScroll: true });
      clear();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [selected, buttons, clear]);
}

function existingId(model: GraphModel, id: string | null): string | null {
  return id !== null && model.entries.has(id) ? id : null;
}

function useGraphInteraction(
  model: GraphModel,
  props: Pick<
    AgentGraphBaseProps,
    "selected" | "defaultSelected" | "onSelectedChange" | "onSelect"
  >,
): GraphInteraction {
  const [innerSelected, setInnerSelected] = useState<string | null>(props.defaultSelected ?? null);
  const [hovered, hover] = useState<string | null>(null);
  const [focused, focus] = useState<string | null>(null);
  const [buttons] = useState(() => new Map<string, HTMLButtonElement>());
  const dialogId = useId();
  const controlled = props.selected !== undefined;
  if (!controlled && innerSelected !== null && !model.entries.has(innerSelected)) {
    setInnerSelected(null);
  }
  const selected = existingId(model, controlled ? (props.selected ?? null) : innerSelected);
  const choose = (node: GraphNode | null) => {
    const nextId = node?.id ?? null;
    if (!controlled) setInnerSelected(nextId);
    props.onSelectedChange?.(nextId);
    props.onSelect?.(node);
  };
  useGraphDismiss(selected, buttons, () => choose(null));
  const highlight = existingId(model, selected ?? hovered ?? focused);
  return { selected, highlight, buttons, dialogId, choose, hover, focus };
}

interface GraphBoardProps extends GraphViewProps {
  calls: readonly GraphCall[];
  fixed: number | undefined;
}

function GraphBoard({ nodes, ui, model, calls, format, labels, fixed }: GraphBoardProps) {
  const { ref, width, height, small, reduced } = useGraphSize(fixed);
  const points = graphLayout(nodes, model, width, height, small);
  const entry = ui.selected === null ? undefined : model.entries.get(ui.selected);
  const layout = { width, height, small, reduced };
  function close() {
    ui.choose(null);
    if (entry) ui.buttons.get(entry.node.id)?.focus({ preventScroll: true });
  }
  return (
    <div
      data-slot="agent-graph-board"
      className="isolate overflow-hidden rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border/50"
    >
      <div ref={ref} className="relative" style={{ height }}>
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 h-1/4 w-1/5 -translate-1/2 rounded-full bg-(--graph-blue)/10 blur-2xl"
        />
        <GraphLinks
          model={model}
          points={points}
          highlight={ui.highlight}
          calls={calls}
          reduced={reduced}
        />
        <GraphNodes model={model} points={points} interaction={ui} labels={labels} {...layout} />
        {entry && (
          <GraphDetail
            key={entry.node.id}
            entry={entry}
            model={model}
            id={ui.dialogId}
            format={format}
            labels={labels}
            point={points.get(entry.node.id)!}
            close={close}
            {...layout}
          />
        )}
      </div>
      <GraphLegend labels={labels} />
    </div>
  );
}

function useGraphState<TSource>(props: AgentGraphProps<TSource>) {
  const adapted = useAdaptedData(props);
  const nodes = adapted?.nodes ?? NO_NODES;
  const calls = adapted?.calls ?? NO_CALLS;
  const edges = adapted?.edges ?? NO_EDGES;
  const status: DataStatus = resolveDataStatus(props.status, nodes.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_GRAPH_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? formatGraphValue;
  const clock = useGraphClock(props.now, status === "success");
  const heatWindow = props.heatWindow ?? 20000;
  const model = useMemo(
    () => graphModel(nodes, calls, edges, clock, heatWindow),
    [nodes, calls, edges, clock, heatWindow],
  );
  const ui = useGraphInteraction(model, props);
  const view: GraphViewProps = { nodes, model, ui, format, labels };
  return { status, calls, labels, view };
}

export function AgentGraph<TSource = AgentGraphData>(props: AgentGraphProps<TSource>) {
  const { status, calls, labels, view } = useGraphState(props);
  const titleId = useId();
  return (
    <article
      {...nativeSectionProps(props)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-graph"
      data-status={status}
      className={cn(graphRoot, props.className)}
    >
      <GraphBar
        {...view}
        titleId={titleId}
        title={props.title ?? labels.title}
        showStats={status === "success"}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        <GraphBoard {...view} calls={calls} fixed={props.height} />
        <GraphDescription model={view.model} format={view.format} labels={labels} />
      </DataState>
    </article>
  );
}
