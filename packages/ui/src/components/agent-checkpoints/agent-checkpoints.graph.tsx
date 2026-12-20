import { cn } from "@matt-ui/utils";
import type { CheckpointHistory, CheckpointNode } from "./agent-checkpoints.model.js";
import { pathColor, rowHeight } from "./agent-checkpoints.variants.js";

const yAt = (node: CheckpointNode) => rowHeight * (node.index + 0.5);
const xAt = (node: CheckpointNode, spacing: number) => 15 + (node.attempt - 1) * spacing;

const connection = (node: CheckpointNode, parent: CheckpointNode, spacing: number) => {
  const x = xAt(parent, spacing);
  const y = yAt(parent);
  const target = xAt(node, spacing);
  if (!node.fork) return `M${x} ${y}V${yAt(node)}`;
  return `M${x} ${y}C${x} ${y + 13} ${target} ${y + 10} ${target} ${y + 24}V${yAt(node)}`;
};

const nodeStyle = (node: CheckpointNode, current: CheckpointNode | undefined) =>
  cn(
    "transition-colors duration-(--ui-duration-normal)",
    node.active ? "fill-current stroke-card" : "fill-card stroke-muted-foreground/40",
    node.active && node !== current && "fill-current/65",
  );

export const CheckpointGraph = ({ history }: { history: CheckpointHistory }) => {
  const { nodes, attempts, current } = history;
  const width = 30 + Math.min(70, (attempts - 1) * 14);
  const height = nodes.length * rowHeight;
  const spacing = (width - 30) / Math.max(1, attempts - 1);
  return (
    <svg
      data-slot="checkpoints-graph"
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn(
        "pointer-events-none max-w-[22%] shrink-0 [&_path]:[vector-effect:non-scaling-stroke]",
        pathColor,
      )}
    >
      {nodes.map(
        (node) =>
          node.parent && (
            <path
              key={node.point.id}
              d={connection(node, node.parent, spacing)}
              data-fork={node.fork || undefined}
              pathLength={1}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className={cn(
                "transition-colors duration-(--ui-duration-normal)",
                node.active ? "opacity-70" : "text-muted-foreground/30",
              )}
            />
          ),
      )}
      {nodes.map((node) => (
        <circle
          key={node.point.id}
          cx={xAt(node, spacing)}
          cy={yAt(node)}
          r={node === current ? 4.5 : 3.5}
          strokeWidth={1.5}
          className={nodeStyle(node, current)}
        />
      ))}
    </svg>
  );
};
