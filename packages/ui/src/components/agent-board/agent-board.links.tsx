import { cn } from "@matt-ui/utils";
import type { BoardEdge, summarizeBoard } from "./agent-board.model.js";
import { BOARD_COLORS } from "./agent-board.variants.js";

interface LinkProps {
  data: ReturnType<typeof summarizeBoard>;
  direction: "in" | "out";
  latest: string | undefined;
  selected: { row: "agents" | "projects" | "outputs"; index: number } | null;
}

const route = (edge: BoardEdge, sources: number, targets: number) => {
  const x = ((edge.from + 0.5) * 800) / sources;
  const end = ((edge.to + 0.5) * 800) / targets;
  if (x === end) return `M${x} 0 V72`;
  const y = 22 + (28 * (edge.from + 0.5)) / sources;
  const radius = Math.min(7, Math.abs(end - x) / 2);
  const dx = radius * Math.sign(end - x);
  return `M${x} 0 V${y - radius} Q${x} ${y} ${x + dx} ${y} H${end - dx} Q${end} ${y} ${end} ${y + radius} V72`;
};

const related = (
  edge: BoardEdge,
  selected: LinkProps["selected"],
  direction: LinkProps["direction"],
) => {
  if (!selected) return false;
  if (selected.row === "projects")
    return selected.index === (direction === "in" ? edge.to : edge.from);
  if (selected.row === "agents") return direction === "in" && selected.index === edge.from;
  return direction === "out" && selected.index === edge.to;
};

const Spark = ({ direction, d }: { direction: LinkProps["direction"]; d: string }) => (
  <path
    data-spark={direction}
    d={d}
    stroke="currentColor"
    pathLength={1}
    strokeDasharray=".23 2"
    strokeWidth={2.5}
  />
);

export const BoardLinks = ({ data, direction, latest, selected }: LinkProps) => {
  const incoming = direction === "in";
  const edges = incoming ? data.incoming : data.outgoing;
  const sourceCount = incoming ? data.people.size : data.work.size;
  const targetCount = incoming ? data.work.size : data.results.size;
  if (!sourceCount || !targetCount) return null;
  return (
    <div
      aria-hidden="true"
      data-slot="board-gap"
      className="pointer-events-none relative -mx-1 hidden h-[72px] @min-[40rem]:block"
    >
      <svg
        data-slot="board-links"
        viewBox="0 0 800 72"
        preserveAspectRatio="none"
        fill="none"
        strokeLinecap="round"
        className="absolute inset-0 size-full overflow-visible"
      >
        {edges.map((edge) => {
          const d = route(edge, sourceCount, targetCount);
          const active = related(edge, selected, direction);
          const color = BOARD_COLORS[edge.agent.tone ?? "blue"];
          return (
            <g key={`${edge.from}:${edge.to}`} className={color}>
              <path
                d={d}
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                strokeWidth={active ? 1.8 : 1.15}
                strokeOpacity={active ? 1 : direction === "in" ? 0.48 : 0.36}
                className={cn(!active && direction === "out" && "text-muted-foreground")}
              />
              {edge.updateId === latest && <Spark key={latest} direction={direction} d={d} />}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
