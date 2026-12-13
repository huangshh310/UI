import { useId, useRef, useLayoutEffect } from "react";
import type { MachineEdge, MachineLayout, MachineNode } from "./agent-state-machine.model.js";

type Point = [number, number];
function corners(points: Point[]) {
  const [first, ...rest] = points;
  let path = `M${first!.join(" ")}`;
  for (const [i, [x, y]] of rest.entries()) {
    const before = points[i]!,
      after = rest[i + 1];
    if (!after) return `${path} L${x} ${y}`;
    const near = ([a, b]: Point) => `${x + Math.sign(a - x) * 4} ${y + Math.sign(b - y) * 4}`;
    path += ` L${near(before)} Q${x} ${y} ${near(after)}`;
  }
  return path;
}
function loop({ x, y }: MachineNode) {
  const top = y - 49;
  return {
    x,
    y: top,
    path: corners([
      [x + 27, y - 29],
      [x + 27, top],
      [x - 27, top],
      [x - 27, y - 31],
    ]),
  };
}
function over({ from: a, to: b }: MachineEdge, height: number) {
  const lower = a.row > 0 || b.row > 0;
  const y = lower ? height - 28 : 34,
    sign = lower ? 1 : -1;
  const start = a.x - 14,
    end = b.x + 14;
  return {
    x: (start + end) / 2,
    y,
    path: corners([
      [start, a.y + 29 * sign],
      [start, y],
      [end, y],
      [end, b.y + 31 * sign],
    ]),
  };
}
function route(edge: MachineEdge, height: number) {
  const { from: a, to: b } = edge;
  if (a === b) return loop(a);
  if (b.col < a.col || b.col - a.col > 1) return over(edge, height);
  const y = (a.y + b.y) / 2;
  if (a.col === b.col) {
    const dir = Math.sign(b.y - a.y),
      x = a.x + 18 * dir;
    return { x, y, path: `M${x} ${a.y + 29 * dir} V${b.y - 31 * dir}` };
  }
  const x = (a.x + b.x) / 2;
  return {
    x,
    y,
    path:
      a.row === b.row
        ? `M${a.x + 75} ${a.y} H${b.x - 77}`
        : corners([
            [a.x + 75, a.y],
            [x, a.y],
            [x, b.y],
            [b.x - 77, b.y],
          ]),
  };
}
export const machinePaths = (model: MachineLayout) =>
  model.edges.map((edge) => ({ edge, ...route(edge, model.height) }));
export type MachinePaths = ReturnType<typeof machinePaths>;

function useTravel(paths: MachinePaths, current: string | undefined) {
  const last = useRef(current),
    dot = useRef<SVGCircleElement>(null);
  const previous = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const counts = previous.current;
    const next = paths.find(
      ({ edge }) =>
        edge.from.state.id === last.current &&
        edge.to.state.id === current &&
        (current !== last.current || edge.count > (counts.get(edge.key) ?? edge.count)),
    );
    last.current = current;
    counts.clear();
    for (const { edge } of paths) counts.set(edge.key, edge.count);
    const light = dot.current;
    if (!next || !light?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    light.style.offsetPath = `path('${next.path}')`;
    const duration = parseFloat(getComputedStyle(light).getPropertyValue("--ui-duration-slow"));
    light.animate(
      [
        { offsetDistance: "0%", opacity: 0 },
        { offsetDistance: "18%", opacity: 1 },
        { offsetDistance: "90%", opacity: 1 },
        { offsetDistance: "100%", opacity: 0 },
      ],
      { duration: duration * 1.6, easing: "ease-in-out" },
    );
  }, [paths, current]);
  return dot;
}
function MachineMarkers({ id, first }: { id: string; first: MachineNode }) {
  return (
    <>
      <defs>
        <marker
          id={`${id}-end`}
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 0L7 4L0 8Z" fill="currentColor" />
        </marker>
        <marker
          id={`${id}-start`}
          markerWidth="9"
          markerHeight="9"
          refX="4.5"
          refY="4.5"
          markerUnits="userSpaceOnUse"
        >
          <circle cx="4.5" cy="4.5" r="3.25" stroke="currentColor" className="fill-card" />
        </marker>
      </defs>
      <g opacity=".52">
        <circle cx={first.x - 111} cy={first.y} r="6" fill="currentColor" />
        <path
          d={`M${first.x - 105} ${first.y}h28`}
          stroke="currentColor"
          markerEnd={`url(#${id}-end)`}
        />
      </g>
    </>
  );
}
export function MachineLines({
  paths,
  first,
  active,
  current,
}: {
  paths: MachinePaths;
  first: MachineNode;
  active?: MachineNode | MachineEdge;
  current?: string;
}) {
  const id = useId(),
    dot = useTravel(paths, current);
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible text-foreground"
      fill="none"
    >
      <MachineMarkers first={first} id={id} />
      {paths.map(({ edge, path }) => {
        const match = active === edge || edge.from === active || edge.to === active;
        return (
          <path
            key={edge.key}
            d={path}
            data-slot="machine-path"
            opacity={match ? 0.78 : active ? 0.12 : edge.count ? 0.44 : 0.16}
            stroke="currentColor"
            strokeWidth={match ? 1.4 : 1}
            markerStart={`url(#${id}-start)`}
            markerEnd={`url(#${id}-end)`}
          />
        );
      })}
      <circle
        ref={dot}
        data-slot="machine-light"
        className="fill-[oklch(from_var(--ui-info,var(--info))_l_c_250)] drop-shadow-sm"
        opacity="0"
        r="3"
      />
    </svg>
  );
}
