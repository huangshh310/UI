import { useLayoutEffect, useState, type RefObject } from "react";
import { cn } from "@matt-ui/utils";
import { loopCount, loopId, loopRoute } from "./agent-loop.model.js";
import { loopStates } from "./agent-loop.variants.js";
import type { AgentLoopLabels, LoopBack, LoopStep } from "./agent-loop.types.js";

interface StepMetric {
  cx: number;
  cy: number;
}

interface LoopsProps {
  steps: LoopStep[];
  loops: LoopBack[];
  board: RefObject<HTMLDivElement | null>;
  stacked: boolean;
  activeLoop?: string;
  selectedId?: string;
  labels: AgentLoopLabels;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}

interface ArcItem {
  id: string;
  loop: LoopBack;
  count: number;
  from: number;
  to: number;
  lane: number;
  active: boolean;
}

const arcDepth = (index: number) => 26 + index * 28;
const arcLane = (index: number) => 15 + index * 21;

function useStepMetrics(
  board: RefObject<HTMLDivElement | null>,
  steps: LoopStep[],
  stacked: boolean,
): StepMetric[] {
  const [metrics, setMetrics] = useState<StepMetric[]>([]);
  useLayoutEffect(() => {
    const measure = () => {
      const host = board.current;
      if (!host) return;
      const box = host.getBoundingClientRect();
      setMetrics(
        steps.map((step) => {
          const node = host.querySelector<HTMLElement>(`[data-loop-step="${step.id}"]`);
          if (!node) return { cx: 0, cy: 0 };
          const rect = node.getBoundingClientRect();
          return {
            cx: stacked ? 0 : rect.left + rect.width / 2 - box.left,
            cy: stacked ? rect.top + rect.height / 2 - box.top : 0,
          };
        }),
      );
    };
    const frame = requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined" || !board.current) {
      return () => cancelAnimationFrame(frame);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(board.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [board, steps, stacked]);
  return metrics;
}

function landingOffsets(loops: LoopBack[], gap: number): number[] {
  const groups = new Map<string, number[]>();
  loops.forEach((loop, index) => {
    const list = groups.get(loop.to) ?? [];
    list.push(index);
    groups.set(loop.to, list);
  });
  const offsets = Array.from({ length: loops.length }, () => 0);
  for (const indices of groups.values()) {
    const mid = (indices.length - 1) / 2;
    indices.forEach((loopIndex, slot) => {
      offsets[loopIndex] = (slot - mid) * gap;
    });
  }
  return offsets;
}

const horizontalArc = (from: number, to: number, depth: number) =>
  `M ${from} 2 V ${depth - 5} Q ${from} ${depth} ${from - 5} ${depth} H ${to + 5} Q ${to} ${depth} ${to} ${depth - 5} V 8`;

const verticalArc = (fromY: number, toY: number, laneX: number) =>
  `M 2 ${fromY} H ${laneX - 5} Q ${laneX} ${fromY} ${laneX} ${fromY - 5} V ${toY + 5} Q ${laneX} ${toY} ${laneX - 5} ${toY} H 8`;

function arcTone(active: boolean, count: number): string {
  if (active) return "text-(--loop-blue)";
  return count > 0 ? "text-muted-foreground/45" : "text-border";
}

function metricAxis(metric: StepMetric | undefined, stacked: boolean): number {
  return stacked ? (metric?.cy ?? 0) : (metric?.cx ?? 0);
}

function buildItems(
  steps: LoopStep[],
  loops: LoopBack[],
  metrics: StepMetric[],
  stacked: boolean,
  activeLoop?: string,
): ArcItem[] {
  const offsets = landingOffsets(loops, 10);
  return loops.map((loop, index) => {
    const id = loopId(loop);
    const fromBase = metricAxis(metrics[steps.findIndex((s) => s.id === loop.from)], stacked);
    const toBase = metricAxis(metrics[steps.findIndex((s) => s.id === loop.to)], stacked);
    return {
      id,
      loop,
      count: loopCount(loop),
      from: stacked ? fromBase : fromBase + 6,
      to: toBase + offsets[index]!,
      lane: stacked ? arcLane(index) : arcDepth(index),
      active: activeLoop === id,
    };
  });
}

function pillExtra(
  steps: LoopStep[],
  item: ArcItem,
  labels: AgentLoopLabels,
  compact?: boolean,
): string {
  const times = labels.loopCount(item.count);
  const route = loopRoute(steps, item.loop, labels);
  return compact
    ? [item.loop.label, route, times].filter(Boolean).join("，")
    : `${route}，${times}`;
}

function LoopPill(props: {
  steps: LoopStep[];
  item: ArcItem;
  selected: boolean;
  compact?: boolean;
  labels: AgentLoopLabels;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const { item, compact, labels } = props;
  const extra = pillExtra(props.steps, item, labels, compact);
  const pos = compact
    ? { left: item.lane, top: (item.from + item.to) / 2 }
    : { left: (item.from + item.to) / 2, top: item.lane };
  return (
    <button
      type="button"
      data-slot="agent-loop-arc"
      aria-expanded={props.selected}
      className={cn(
        loopStates.loopButton,
        compact && "h-4.5 px-1.5 text-[10px]",
        item.count === 0 ? "bg-muted/70 text-muted-foreground" : "text-muted-foreground",
        item.active && "text-(--loop-blue) ring-(--loop-blue)/45",
        props.selected && "text-foreground ring-2 ring-ring",
      )}
      style={pos}
      onClick={(event) => props.onOpen(item.loop, event.currentTarget)}
    >
      {!compact && item.loop.label ? <span>{item.loop.label}</span> : null}
      <span className={cn("tabular-nums", item.count > 0 && "font-semibold text-foreground")}>
        {item.count}×
      </span>
      <span className="sr-only">，{extra}</span>
    </button>
  );
}

function LoopDesktop(props: {
  steps: LoopStep[];
  items: ArcItem[];
  selectedId?: string;
  labels: AgentLoopLabels;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const height = arcDepth(props.items.length - 1) + 18;
  return (
    <div data-slot="agent-loop-arcs" className="relative w-full" style={{ height }}>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        {props.items.map((item) => (
          <g key={item.id} className={arcTone(item.active, item.count)}>
            <path
              d={horizontalArc(item.from, item.to, item.lane)}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.35}
            />
            <path
              d={`M ${item.to - 3.5} 8 L ${item.to} 2 L ${item.to + 3.5} 8 Z`}
              fill="currentColor"
            />
          </g>
        ))}
      </svg>
      {props.items.map((item) => (
        <LoopPill
          key={item.id}
          steps={props.steps}
          item={item}
          selected={props.selectedId === item.id}
          labels={props.labels}
          onOpen={props.onOpen}
        />
      ))}
    </div>
  );
}

function LoopVertical(props: {
  steps: LoopStep[];
  items: ArcItem[];
  selectedId?: string;
  labels: AgentLoopLabels;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const width = arcLane(props.items.length - 1) + 15;
  return (
    <div data-slot="agent-loop-arcs" className="relative shrink-0" style={{ width }}>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        {props.items.map((item) => (
          <g key={item.id} className={arcTone(item.active, item.count)}>
            <path
              d={verticalArc(item.from, item.to, item.lane)}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.35}
            />
            <path
              d={`M 8 ${item.to - 3.5} L 2 ${item.to} L 8 ${item.to + 3.5} Z`}
              fill="currentColor"
            />
          </g>
        ))}
      </svg>
      {props.items.map((item) => (
        <LoopPill
          key={item.id}
          compact
          steps={props.steps}
          item={item}
          selected={props.selectedId === item.id}
          labels={props.labels}
          onOpen={props.onOpen}
        />
      ))}
    </div>
  );
}

export function LoopArcs({
  steps,
  loops,
  board,
  stacked,
  activeLoop,
  selectedId,
  labels,
  onOpen,
}: LoopsProps) {
  const metrics = useStepMetrics(board, steps, stacked);
  if (loops.length === 0) return null;
  const items = buildItems(steps, loops, metrics, stacked, activeLoop);
  return stacked ? (
    <LoopVertical
      steps={steps}
      items={items}
      selectedId={selectedId}
      labels={labels}
      onOpen={onOpen}
    />
  ) : (
    <LoopDesktop
      steps={steps}
      items={items}
      selectedId={selectedId}
      labels={labels}
      onOpen={onOpen}
    />
  );
}
