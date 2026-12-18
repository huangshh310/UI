import { cn } from "@matt-ui/utils";
import type { CSSProperties } from "react";
import type { GraphNode, GraphPulse } from "./memory-graph.model.js";
import type { Memory } from "./memory-graph.types.js";

const spots = [
  { x: 6, y: 245, port: 285, bend: 241 },
  { x: 6, y: 347, port: 307, bend: 241 },
  { x: 39, y: 149, port: 264, bend: 258 },
  { x: 39, y: 443, port: 328, bend: 258 },
  { x: 139, y: 41, port: 246, bend: 92 },
  { x: 139, y: 551, port: 346, bend: 500 },
];

function wire(slot: number) {
  const { x, y, port, bend } = spots[slot]!;
  const sign = slot % 2 ? 1 : -1;
  if (slot >= 4) {
    return {
      cx: 288,
      cy: port,
      path: `M288 ${port} V${bend + sign * -8} q0 ${sign * 8} -8 ${sign * 8} H251 q-8 0 -8 ${sign * 8} V${y - sign * 37}`,
    };
  }
  const r = Math.min(7, (bend - x - 208) / 2);
  return {
    cx: 268,
    cy: port,
    path: `M268 ${port} H${bend + r} q${-r} 0 ${-r} ${sign * r} V${y - sign * r} q0 ${sign * r} ${-r} ${sign * r} H${x + 208}`,
  };
}

const wires = spots.map((_, i) => wire(i));

export function spotStyle(node: GraphNode, delayed: boolean) {
  const { x, y } = spots[node.slot]!;
  const left = node.side === "memory" ? x : 760 - 208 - x;
  const delay = delayed ? "2.8" : "1.2";
  return {
    "--mg-y": `${y - 37}px`,
    "--mg-x": `${left / 7.6}%`,
    "--mg-delay": `calc(${delay} * var(--ui-duration-slow))`,
  } as CSSProperties;
}

function memoriesLinked(a: Memory, b: Memory) {
  return (
    a.replaces === b.id ||
    b.replaces === a.id ||
    a.related?.includes(b.id) ||
    b.related?.includes(a.id)
  );
}

function Relationship({ from, to }: { from: number; to: number }) {
  const a = spots[from]!;
  const b = spots[to]!;
  const sign = a.y < b.y ? 1 : -1;
  const x = Math.max(1, Math.min(a.x, b.x) - 15);
  const r = Math.min(6, a.x - x, b.x - x);
  return (
    <path
      d={`M${a.x} ${a.y} H${x + r} q${-r} 0 ${-r} ${sign * r} V${b.y - sign * r} q0 ${sign * r} ${r} ${sign * r} H${b.x}`}
      strokeDasharray="4 4"
      className="stroke-trail"
    />
  );
}

interface LinesProps {
  nodes: GraphNode[];
  inspect?: Memory;
  pulse: GraphPulse;
  source?: number;
}

function beam(path: string, reverse: boolean, delayed: boolean, version: number) {
  const style = {
    "--mg-delay": delayed ? "calc(var(--ui-duration-slow)*1.6)" : "0s",
    animationDirection: reverse ? "reverse" : "normal",
  } as CSSProperties;
  return (
    <path
      key={version}
      data-mg-pulse=""
      style={style}
      d={path}
      pathLength="1"
      strokeDasharray=".23 1.2"
      strokeWidth={2.5}
      className="stroke-trail motion-reduce:hidden"
    />
  );
}

function lineState(node: GraphNode, inspect?: Memory, source?: number) {
  const muted = node.disabled || node.outdated;
  const link =
    inspect && node.memory && node.slot !== source && memoriesLinked(inspect, node.memory);
  const highlighted = link || (inspect?.via && inspect.via === node.tool?.id);
  return { muted, linked: link ? source : undefined, highlighted };
}

function Connections({ nodes, inspect, pulse, source }: LinesProps) {
  return nodes.map((node) => {
    const { path, cx, cy } = wires[node.slot]!;
    const { muted, linked, highlighted } = lineState(node, inspect, source);
    const anchor = `${node.side}-${node.slot}`;
    const direction = pulse.targets.get(anchor);
    return (
      <g key={anchor}>
        <path
          d={path}
          data-mg-active={node.active ? "" : undefined}
          strokeDasharray={node.active ? "5 4" : undefined}
          className={cn(
            "stroke-trail/50",
            muted && "stroke-input/50",
            (node.active || highlighted) && "stroke-trail",
          )}
        />
        {direction && beam(path, direction === "incoming", direction === "delayed", pulse.version)}
        <circle
          cx={cx}
          cy={cy}
          r={3}
          className={cn("fill-card stroke-trail/65", muted && "stroke-input")}
        />
        {linked !== undefined && <Relationship from={linked} to={node.slot} />}
      </g>
    );
  });
}

interface GraphPathsProps {
  left: GraphNode[];
  right: GraphNode[];
  flash: GraphPulse;
  inspect?: Memory;
}

export function GraphPaths({ left, right, flash, inspect }: GraphPathsProps) {
  const source = inspect && left.find((n) => n.memory === inspect)?.slot;
  return (
    <svg
      aria-hidden
      viewBox="0 0 760 592"
      preserveAspectRatio="none"
      fill="none"
      strokeWidth="1.4"
      strokeLinecap="round"
      className="pointer-events-none absolute inset-0 hidden size-full overflow-visible @min-[640px]/mg:block"
    >
      <Connections nodes={left} inspect={inspect} source={source} pulse={flash} />
      <g transform="translate(760 0) scale(-1 1)">
        <Connections nodes={right} inspect={inspect} pulse={flash} />
      </g>
    </svg>
  );
}
