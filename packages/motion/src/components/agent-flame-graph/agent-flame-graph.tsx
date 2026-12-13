"use client";

import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import {
  dollarCost,
  flameRoot,
  flameLayout,
  flameSearch,
  flameTime,
  flameTokens,
} from "./agent-flame-graph.model.js";
import { FlameToolbar } from "./agent-flame-graph.toolbar.js";
import { FlameTree } from "./agent-flame-graph.tree.js";
import type { AgentFlameGraphProps } from "./agent-flame-graph.types.js";
import { agentFlameGraphVariants, flameStyles } from "./agent-flame-graph.variants.js";

function useFlameValue<T>(
  value: T | undefined,
  initial: T,
  change: ((next: T) => void) | undefined,
) {
  const [local, setLocal] = useState(initial);
  const update = (next: T) => {
    if (value === undefined) setLocal(next);
    change?.(next);
  };
  return [value === undefined ? local : value, update] as const;
}
function useElapsed(
  root: AgentFlameGraphProps["root"],
  now: number | undefined,
  startedAt: number | undefined,
) {
  const [elapsed, setElapsed] = useState(0);
  const liveId = now === undefined && root.end === undefined ? root.id : undefined;
  useEffect(() => {
    if (liveId === undefined) return;
    const start = startedAt ?? Date.now();
    const tick = () => setElapsed(Date.now() - start);
    tick();
    const timer = window.setInterval(tick, 200);
    return () => window.clearInterval(timer);
  }, [liveId, startedAt]);
  return now ?? root.end ?? elapsed;
}
function useGraph(props: AgentFlameGraphProps) {
  const {
    root,
    now,
    startedAt,
    metric,
    defaultMetric = "time",
    onMetricChange,
    zoomId,
    defaultZoomId = null,
    onZoomChange,
    query,
    defaultQuery = "",
    onQueryChange,
    formatCost = dollarCost,
    ...rest
  } = props;
  const [unit, setMetric] = useFlameValue(metric, defaultMetric, onMetricChange);
  const [selection, setZoom] = useFlameValue(zoomId, defaultZoomId, onZoomChange);
  const [term, setQuery] = useFlameValue(query, defaultQuery, onQueryChange);
  const elapsed = useElapsed(root, now, startedAt);
  const frame = useMemo(() => flameRoot(root, elapsed), [root, elapsed]);
  const layout = useMemo(() => flameLayout(frame, selection, unit), [frame, selection, unit]);
  const result = useMemo(() => flameSearch(frame, term, unit), [frame, term, unit]);
  const formats = { time: flameTime, tokens: flameTokens, cost: formatCost };
  const zoom = (id: string | null) => setZoom(id === root.id ? null : id);
  return { rest, metric: unit, setMetric, query: term, setQuery, zoom, layout, result, formats };
}
export function AgentFlameGraph(props: AgentFlameGraphProps) {
  const {
    rest: { onRetry, title = "调用分析", rootLabel = "运行", className, ...rest },
    ...graph
  } = useGraph(props);
  const { layout, result } = graph;
  function keyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || !layout.scope.parent) return;
    if (event.key !== "Escape" && event.key !== "Backspace") return;
    if (event.target instanceof HTMLInputElement && event.target.type !== "radio") return;
    event.preventDefault();
    graph.zoom(layout.scope.parent.node.id);
  }
  return (
    <div
      {...rest}
      data-slot="agent-flame-graph"
      className={cn(agentFlameGraphVariants, "pb-3", className)}
    >
      <style>{flameStyles}</style>
      <FlameToolbar
        {...graph}
        onBack={keyDown}
        path={layout.path}
        title={title}
        rootLabel={rootLabel}
      />
      <FlameTree {...graph} onBack={keyDown} matches={result?.matches} retry={onRetry} />
    </div>
  );
}
