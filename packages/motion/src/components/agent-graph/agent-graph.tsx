"use client";
import { cn } from "@matt-ui/utils";
import { Waypoints } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { GraphDetail } from "./agent-graph.detail.js";
import { graphLayout } from "./agent-graph.layout.js";
import { GraphLinks } from "./agent-graph.links.js";
import { graphModel, type GraphModel } from "./agent-graph.model.js";
import { GraphDescription, GraphNodes, type GraphInteraction } from "./agent-graph.nodes.js";
import type { AgentGraphProps, GraphNode, GraphCall } from "./agent-graph.types.js";
import { graphButton, graphLegend, graphRoot, graphStates } from "./agent-graph.variants.js";
const noGraphCalls: GraphCall[] = [];
const noGraphEdges: [string, string][] = [];
function graphMoney(n: number) {
  return "$" + n.toFixed(2);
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
    observer?.observe(ref.current!);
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
function useGraphClock(now: number | undefined) {
  const [clock, setClock] = useState(0);
  useEffect(() => {
    if (now !== undefined) return;
    const tick = () => setClock(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [now]);
  return now ?? clock;
}
function useGraphInteraction(
  model: GraphModel,
  onSelect: AgentGraphProps["onSelect"],
): GraphInteraction {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, hover] = useState<string | null>(null);
  const [focused, focus] = useState<string | null>(null);
  const [buttons] = useState(() => new Map<string, HTMLButtonElement>());
  const dialogId = useId();
  function choose(node: GraphNode | null) {
    setSelected(node?.id ?? null);
    onSelect?.(node);
  }
  const removed = selected !== null && !model.entries.has(selected);
  if (removed) setSelected(null);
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
      setSelected(null);
      onSelect?.(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      buttons.get(selected!)?.focus({ preventScroll: true });
      setSelected(null);
      onSelect?.(null);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [selected, buttons, onSelect]);
  const active = selected ?? hovered ?? focused;
  const highlight = active !== null && model.entries.has(active) ? active : null;
  return { selected, highlight, buttons, dialogId, choose, hover, focus };
}
function Notices({ nodes, ui }: { nodes: readonly GraphNode[]; ui: GraphInteraction }) {
  const urgent = nodes.filter((n) => n.status === "waiting" || n.status === "error");
  return (
    <span aria-live="polite" className="flex flex-wrap gap-1">
      {urgent.map((node) => {
        const status = graphStates[node.status!];
        const Icon = status.icon!;
        return (
          <button
            key={node.id}
            type="button"
            aria-label={status.text + "：" + node.name}
            className={cn(
              graphButton,
              "bg-card px-1.5 py-0.5 shadow-xs hover:bg-muted",
              status.tone,
            )}
            onClick={() => ui.choose(ui.selected === node.id ? null : node)}
          >
            <Icon aria-hidden size={12} />
            {status.text}
          </button>
        );
      })}
    </span>
  );
}
interface GraphViewProps {
  nodes: readonly GraphNode[];
  ui: GraphInteraction;
  model: GraphModel;
  format: (n: number) => string;
}
function GraphBar({ nodes, ui, model, format, title }: GraphViewProps & { title: string }) {
  const agents = nodes.filter((n) => n.kind === "agent").length;
  const tools = nodes.filter((n) => n.kind === "tool").length;
  const cost = nodes.reduce((sum, n) => sum + (n.cost ?? 0), 0);
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span className="inline-flex items-center gap-2 text-[13px] leading-5 font-medium">
        <Waypoints aria-hidden size={14} className="text-(--graph-blue)" />
        {title}
      </span>
      <Notices nodes={nodes} ui={ui} />
      <span className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums text-muted-foreground">
        <span>{agents} 个智能体</span>
        <span>{tools} 个工具</span>
        <span>{model.total} 次/分</span>
        <span className="font-medium text-foreground">{format(cost)}</span>
      </span>
    </div>
  );
}
function GraphLegend() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-1 py-2 text-[11px] text-muted-foreground">
      {graphLegend.map(([name, tone]) => (
        <span key={name} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn(
              "h-0.5 w-4 rounded-full bg-linear-to-r from-transparent to-current",
              tone,
            )}
          />
          {name}
        </span>
      ))}
    </div>
  );
}
interface GraphBoardProps extends GraphViewProps {
  calls: readonly GraphCall[];
  fixed: number | undefined;
}
function GraphBoard({ nodes, ui, model, calls, format, fixed }: GraphBoardProps) {
  const { ref, width, height, small, reduced } = useGraphSize(fixed);
  const points = graphLayout(nodes, model, width, height, small);
  const entry = ui.selected === null ? undefined : model.entries.get(ui.selected);
  const layout = { width, height, small, reduced };
  function close() {
    ui.choose(null);
    if (entry) ui.buttons.get(entry.node.id)?.focus({ preventScroll: true });
  }
  return (
    <div className="isolate overflow-hidden rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border/50">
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
        <GraphNodes model={model} points={points} interaction={ui} {...layout} />
        {entry && (
          <GraphDetail
            key={entry.node.id}
            entry={entry}
            model={model}
            id={ui.dialogId}
            format={format}
            point={points.get(entry.node.id)!}
            close={close}
            {...layout}
          />
        )}
      </div>
      <GraphLegend />
    </div>
  );
}
export function AgentGraph({
  nodes,
  calls = noGraphCalls,
  edges = noGraphEdges,
  formatCost = graphMoney,
  title = "智能体关系图",
  now,
  height,
  heatWindow = 20000,
  onSelect,
  className,
  ...props
}: AgentGraphProps) {
  const clock = useGraphClock(now);
  const model = useMemo(
    () => graphModel(nodes, calls, edges, clock, heatWindow),
    [nodes, calls, edges, clock, heatWindow],
  );
  const ui = useGraphInteraction(model, onSelect);
  const view = { nodes, model, ui, format: formatCost };
  return (
    <section {...props} data-slot="agent-graph" className={cn(graphRoot, className)}>
      <GraphBar {...view} title={title} />
      <GraphBoard {...view} calls={calls} fixed={height} />
      <GraphDescription model={model} format={formatCost} />
    </section>
  );
}
