import { cn } from "@matt-ui/utils";
import { UserRound } from "lucide-react";
import { motion } from "motion/react";
import type { GraphPoint } from "./agent-graph.layout.js";
import type { GraphEntry, GraphModel } from "./agent-graph.model.js";
import type { GraphNode } from "./agent-graph.types.js";
import { graphStates, graphKinds, graphTile, graphButton } from "./agent-graph.variants.js";
export function GraphIcon({ node }: { node: GraphNode }) {
  if (node.icon) return node.icon;
  if (node.kind === "user") return <UserRound />;
  return node.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}
function nodeName({ node, count }: GraphEntry, small: boolean) {
  const { name, detail } = captionText(node, small);
  const status = node.status && graphStates[node.status].text;
  return [
    [name, detail].filter(Boolean).join(" "),
    name !== node.name && node.name,
    graphKinds[node.kind],
    status !== detail && status,
    node.doing,
    "近一分钟 " + count + " 次调用",
  ]
    .filter(Boolean)
    .join("，");
}
interface GraphCaptionProps {
  node: GraphNode;
  point: GraphPoint;
  small: boolean;
  width: number;
}
function captionText(node: GraphNode, small: boolean) {
  const urgent = node.status === "waiting" || node.status === "error";
  const status = graphStates[node.status ?? "idle"];
  const detail = urgent ? status.text : !small && node.kind === "agent" ? node.detail : null;
  return {
    detail,
    tone: urgent ? status.tone : "text-muted-foreground",
    name: small ? (node.short ?? node.name) : node.name,
  };
}
function GraphCaption({ node, point, small, width }: GraphCaptionProps) {
  const { detail, tone, name } = captionText(node, small);
  const limit = Math.min(small ? 64 : 108, 2 * Math.min(point.x, width - point.x) - 4);
  const gap = point.size + 6;
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 flex-col items-center rounded-md bg-card/90 px-0.5 leading-4 whitespace-nowrap"
      style={{
        maxWidth: limit,
        top: point.above ? undefined : gap,
        bottom: point.above ? gap : undefined,
      }}
    >
      <span
        className={cn(
          "max-w-full truncate",
          node.kind === "agent" ? "font-medium" : "text-muted-foreground",
          small ? "text-[11px]" : "text-xs",
        )}
      >
        {name}
      </span>
      {detail && (
        <span className={cn("max-w-full truncate text-[11px] leading-3.5", tone)}>{detail}</span>
      )}
    </span>
  );
}
function NodeMark({ node }: { node: GraphNode }) {
  const { icon: Badge, tone } = graphStates[node.status ?? "idle"];
  return (
    <span
      aria-hidden
      className={cn(
        graphTile,
        "relative size-full rounded-[inherit] [&_svg]:size-[46%]",
        node.kind === "user" && "bg-foreground text-background",
      )}
    >
      <GraphIcon node={node} />
      {Badge && (
        <span
          className={cn(
            "absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-card ring-1 ring-card [&_svg]:size-3.5",
            tone,
          )}
        >
          <Badge />
        </span>
      )}
    </span>
  );
}
export interface GraphInteraction {
  selected: string | null;
  highlight: string | null;
  choose: (node: GraphNode | null) => void;
  hover: (id: string | null) => void;
  focus: (id: string | null) => void;
  buttons: Map<string, HTMLButtonElement>;
  dialogId: string;
}
interface GraphNodesProps {
  model: GraphModel;
  points: Map<string, GraphPoint>;
  small: boolean;
  width: number;
  reduced: boolean;
  interaction: GraphInteraction;
}
interface NodeButtonProps {
  entry: GraphEntry;
  point: GraphPoint;
  view: GraphNodesProps;
}
function NodeButton({ entry, point, view }: NodeButtonProps) {
  const { node } = entry;
  const { id, status } = node;
  const { interaction: ui, reduced } = view;
  const selected = id === ui.selected;
  const dimmed = ui.highlight !== null && ui.highlight !== id && !entry.peers.has(ui.highlight);
  const { size, x, y, lead } = point;
  return (
    <motion.button
      type="button"
      data-graph-node={id}
      aria-label={nodeName(entry, view.small)}
      aria-expanded={selected}
      aria-haspopup="dialog"
      aria-controls={selected ? ui.dialogId : undefined}
      ref={(element) => {
        if (element) ui.buttons.set(id, element);
        else ui.buttons.delete(id);
      }}
      onMouseEnter={() => ui.hover(id)}
      onMouseLeave={() => ui.hover(null)}
      onFocus={() => ui.focus(id)}
      onBlur={() => ui.focus(null)}
      onClick={() => ui.choose(selected ? null : node)}
      initial={reduced ? false : { scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: dimmed ? 0.32 : 1 }}
      transition={{ duration: reduced ? 0 : 0.22 }}
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
      className={cn(
        graphButton,
        "absolute hover:ring-1 hover:ring-(--graph-blue) aria-expanded:ring-2 aria-expanded:ring-(--graph-blue)",
        node.kind === "agent" && "rounded-xl",
        lead && "rounded-2xl",
      )}
    >
      {status === "working" && (
        <span
          aria-hidden
          className="absolute -inset-1.5 animate-pulse rounded-[inherit] bg-(--graph-blue)/10 motion-reduce:animate-none"
        />
      )}
      <NodeMark node={node} />
      <GraphCaption node={node} point={point} small={view.small} width={view.width} />
    </motion.button>
  );
}
export function GraphNodes(view: GraphNodesProps) {
  return (
    <>
      {Array.from(view.model.entries.values(), (entry) => (
        <NodeButton
          key={entry.node.id}
          entry={entry}
          point={view.points.get(entry.node.id)!}
          view={view}
        />
      ))}
    </>
  );
}
export function GraphDescription({
  model,
  format,
}: {
  model: GraphModel;
  format: (n: number) => string;
}) {
  return (
    <ul className="sr-only">
      {Array.from(model.entries.values(), (entry) => (
        <li key={entry.node.id}>
          {nodeName(entry, false)}。费用 {format(entry.node.cost ?? 0)}。
          {Array.from(
            entry.sent,
            ([id, count]) => "调用" + model.entries.get(id)!.node.name + " " + count + " 次",
          ).join("，")}
        </li>
      ))}
    </ul>
  );
}
