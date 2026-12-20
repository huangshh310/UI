import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Layers, Plus } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { AgentPixels, ArtifactMark, ToolMark } from "./memory-graph.icons.js";
import {
  toolTime,
  type GraphNode,
  type GraphPulse,
  type GraphRuntime,
  type GraphSide,
} from "./memory-graph.model.js";
import { spotStyle } from "./memory-graph.paths.js";
import type { Memory, MemoryGraphLabels, MemoryTool } from "./memory-graph.types.js";
import { graphStyle } from "./memory-graph.variants.js";

function MemoryLabel({
  node,
  memory,
  labels,
}: {
  node: GraphNode;
  memory: Memory;
  labels: MemoryGraphLabels;
}) {
  const state = node.disabled ? labels.disabled : node.active ? labels.recalling : null;
  return (
    <>
      <span className="flex w-full min-w-0 items-center gap-1 font-medium">
        <span className={cn("truncate", node.outdated && "line-through")}>{memory.text}</span>
        {node.outdated && (
          <span className="shrink-0 text-[11px] font-normal">{labels.outdated}</span>
        )}
        {state && <span className="shrink-0 text-[11px] font-normal">{state}</span>}
      </span>
      {memory.source && <span className={cn(graphStyle.hint, "max-w-full")}>{memory.source}</span>}
      {memory.artifact && (
        <span className="mt-0.5 flex max-w-full items-center gap-1.5 text-xs leading-4 text-muted-foreground">
          <ArtifactMark artifact={memory.artifact} />
          <span className="truncate">{memory.artifact.name}</span>
        </span>
      )}
    </>
  );
}

function ToolLabel({
  node,
  tool,
  now,
  labels,
}: {
  node: GraphNode;
  tool: MemoryTool;
  now?: number;
  labels: MemoryGraphLabels;
}) {
  const status = node.disabled
    ? labels.disabled
    : node.active
      ? labels.using
      : toolTime(tool.used, now, labels);
  const access = [tool.access, tool.scope].filter(Boolean).join(" · ");
  return (
    <>
      <span className="flex w-full min-w-0 items-center gap-1.5">
        <ToolMark tool={tool} />
        <span className="truncate font-medium">{tool.name}</span>
        <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{status}</span>
      </span>
      {access && <span className={cn(graphStyle.hint, "max-w-full")}>{access}</span>}
      {tool.note && <span className={cn(graphStyle.hint, "max-w-full")}>{tool.note}</span>}
    </>
  );
}

function moveBetween(event: KeyboardEvent<HTMLElement>, side: GraphSide | "agent") {
  const direction = event.key;
  if (direction !== "ArrowLeft" && direction !== "ArrowRight") return;
  const next = direction === "ArrowLeft" ? "memory" : "tool";
  if (side === next) return;
  const target = side === "agent" ? next : "agent";
  const stage = event.currentTarget.closest("[data-mg-stage]");
  const button = stage?.querySelector<HTMLElement>(`[data-mg-part="${target}"][tabindex="0"]`);
  if (!button) return;
  event.preventDefault();
  button.focus();
}

function moveOnSide(event: KeyboardEvent<HTMLElement>, side: GraphSide) {
  const buttons = event.currentTarget.closest("ul")?.querySelectorAll<HTMLElement>("button");
  if (!buttons) return;
  const index = Array.prototype.indexOf.call(buttons, event.currentTarget);
  let next: number;
  switch (event.key) {
    case "Home":
      next = 0;
      break;
    case "End":
      next = buttons.length - 1;
      break;
    case "ArrowDown":
      next = Math.min(index + 1, buttons.length - 1);
      break;
    case "ArrowUp":
      next = Math.max(0, index - 1);
      break;
    default:
      return moveBetween(event, side);
  }
  event.preventDefault();
  buttons[next]?.focus();
}

interface ColumnProps {
  prefix: string;
  side: GraphSide;
  nodes: GraphNode[];
  now?: number;
  total: number;
  flash: GraphPulse;
  labels: MemoryGraphLabels;
  inspect: (memory?: Memory) => void;
}

function CardBody({
  node,
  now,
  labels,
}: {
  node: GraphNode;
  now?: number;
  labels: MemoryGraphLabels;
}) {
  if (node.memory) return <MemoryLabel node={node} memory={node.memory} labels={labels} />;
  if (node.tool) return <ToolLabel node={node} tool={node.tool} now={now} labels={labels} />;
  return (
    <span className="flex items-center gap-2 font-medium">
      <Layers size={15} aria-hidden />
      {node.more}
      {node.active && ` · ${labels.active}`}
    </span>
  );
}

function nodeTitle(node: GraphNode) {
  if (node.memory)
    return [node.memory.text, node.memory.source, node.memory.artifact?.name]
      .filter(Boolean)
      .join(" · ");
  if (node.tool)
    return [node.tool.name, node.tool.access, node.tool.scope, node.tool.note]
      .filter(Boolean)
      .join(" · ");
  return node.more;
}

interface ColumnItemProps extends Omit<ColumnProps, "nodes" | "total"> {
  node: GraphNode;
  focusSlot: (slot: number) => void;
  tabStop: boolean;
}

function ColumnItem(props: ColumnItemProps) {
  const { prefix, side, node, now, flash, labels, inspect, focusSlot, tabStop } = props;
  const anchor = `${side}-${node.slot}`;
  const direction = flash.targets.get(anchor);
  return (
    <li
      data-mg-item=""
      style={spotStyle(node, direction === "delayed")}
      className={graphStyle.item}
    >
      <Popover.Trigger
        id={prefix + anchor}
        data-mg-id={anchor}
        data-mg-part={side}
        tabIndex={tabStop ? 0 : -1}
        data-lit={node.active}
        data-muted={node.disabled || node.outdated}
        title={nodeTitle(node)}
        className={graphStyle.card}
        onKeyDown={(event) => moveOnSide(event, side)}
        onFocus={() => {
          focusSlot(node.slot);
          inspect(node.memory);
        }}
        onBlur={() => inspect()}
        onPointerEnter={() => inspect(node.memory)}
        onPointerLeave={() => inspect()}
      >
        <CardBody node={node} now={now} labels={labels} />
        {direction && direction !== "incoming" && (
          <span
            key={flash.version}
            aria-hidden
            data-mg-glow=""
            className={cn(
              "pointer-events-none absolute inset-0 from-trail/25 to-transparent motion-reduce:hidden",
              side === "tool" ? "bg-linear-to-r" : "bg-linear-to-l",
            )}
          />
        )}
      </Popover.Trigger>
    </li>
  );
}

export function GraphColumn({ nodes, total, ...props }: ColumnProps) {
  const [slot, setSlot] = useState<number>();
  if (!nodes.length) return null;
  const active = nodes.some((n) => n.slot === slot) ? slot : nodes[0]!.slot;
  const name = props.side === "memory" ? props.labels.memoriesHeading : props.labels.toolsHeading;
  return (
    <ul aria-label={name} data-mg-list={props.side} className={cn(graphStyle.list, "text-trail")}>
      <li aria-hidden className="text-xs text-muted-foreground @min-[640px]/mg:hidden">
        {name}　{total}
      </li>
      {nodes.map((node) => (
        <ColumnItem
          {...props}
          key={node.slot}
          node={node}
          focusSlot={setSlot}
          tabStop={node.slot === active}
        />
      ))}
    </ul>
  );
}

interface AgentCardProps {
  graph: GraphRuntime;
  prefix: string;
  using: Set<string>;
  status?: string;
}

function ConnectedTools({ graph, using }: Pick<AgentCardProps, "graph" | "using">) {
  const tools = graph.tools.slice(0, 6);
  return (
    <span aria-hidden className="flex h-5 w-full items-center gap-1.5">
      {tools.map((tool) => (
        <span
          key={tool.id}
          title={tool.name}
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-md ring-1 ring-border",
            using.has(tool.id) ? "bg-trail/10 ring-trail/40" : "opacity-45",
          )}
        >
          <ToolMark tool={tool} />
        </span>
      ))}
      {graph.tools.length > 6 && (
        <span className="truncate text-xs text-muted-foreground">+{graph.tools.length - 6}</span>
      )}
    </span>
  );
}

export function AgentCard({ graph, prefix, using, status }: AgentCardProps) {
  const { agent, labels } = graph;
  const add = Boolean(graph.onAddTool || graph.onAddFiles);
  const hint = status ?? agent.subtitle ?? labels.memoryCount(graph.memories.length);
  return (
    <Popover.Trigger
      id={prefix + "agent"}
      data-mg-id="agent"
      data-mg-part="agent"
      tabIndex={0}
      className={graphStyle.agent}
      title={`${agent.name} · ${hint}`}
      onKeyDown={(event) => moveBetween(event, "agent")}
    >
      <span className="flex w-full min-w-0 items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-card shadow-xs ring-1 ring-border"
        >
          {agent.logo ?? <AgentPixels working={Boolean(status)} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{agent.name}</span>
          <span data-mg-status={status ? "" : undefined} className={graphStyle.hint}>
            {hint}
          </span>
        </span>
        {add && (
          <>
            <Plus aria-hidden size={14} className="shrink-0 text-muted-foreground" />
            <span className="sr-only">{labels.addResourceHint}</span>
          </>
        )}
      </span>
      {graph.tools.length > 0 && <ConnectedTools graph={graph} using={using} />}
    </Popover.Trigger>
  );
}
