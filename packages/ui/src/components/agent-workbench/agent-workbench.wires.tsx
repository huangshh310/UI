import { useLayoutEffect, useRef, useState } from "react";

type BenchPoint = { x: number; y: number };
type BenchWire = { id: string; from: BenchPoint; to: BenchPoint; path: string };
function toolWire(id: string, from: BenchPoint, to: BenchPoint): BenchWire {
  const mid = (from.y + to.y) / 2;
  const radius = Math.min(7, Math.abs(from.x - to.x) / 2);
  const bend = radius * Math.sign(to.x - from.x);
  const path = `M${from.x} ${from.y} V${mid - radius} q0 ${radius} ${bend} ${radius} H${to.x - bend} q${bend} 0 ${bend} ${radius} V${to.y}`;
  return { id, from, to, path };
}
function benchWires(stage: HTMLElement) {
  const agent = stage.querySelector<HTMLElement>("[data-slot=workbench-agent]")!;
  const user = stage.querySelector<HTMLElement>("[data-slot=workbench-user]")!;
  const files = stage.querySelector<HTMLElement>("[data-slot=workbench-files]");
  const tools = stage.querySelectorAll<HTMLElement>("[data-bench-tool]");
  if (user.offsetTop + user.offsetHeight <= agent.offsetTop) return [];
  const y = agent.offsetTop + agent.offsetHeight / 2;
  const left = agent.offsetLeft,
    right = left + agent.offsetWidth;
  const start = user.offsetLeft + user.offsetWidth;
  const wires: BenchWire[] = [
    { id: "user", from: { x: start, y }, to: { x: left, y }, path: `M${start} ${y}H${left}` },
  ];
  if (files)
    wires.push({
      id: "files",
      from: { x: right, y },
      to: { x: files.offsetLeft, y },
      path: `M${right} ${y}H${files.offsetLeft}`,
    });
  tools.forEach((tool, index) => {
    const to = { x: tool.offsetLeft + tool.offsetWidth / 2, y: tool.offsetTop };
    const center = index === (tools.length - 1) / 2;
    const x = center ? to.x : left + ((index + 1) * agent.offsetWidth) / (tools.length + 1);
    wires.push(
      toolWire(tool.dataset.benchTool!, { x, y: agent.offsetTop + agent.offsetHeight }, to),
    );
  });
  return wires;
}
function useBenchWires() {
  const svg = useRef<SVGSVGElement>(null);
  const [wires, setWires] = useState<BenchWire[]>([]);
  useLayoutEffect(() => {
    const stage = svg.current!.parentElement!;
    if (typeof ResizeObserver === "undefined") return;
    const refresh = () => setWires(benchWires(stage));
    const observer = new ResizeObserver(refresh);
    observer.observe(stage);
    for (const el of stage.querySelectorAll("[data-bench-node]")) observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { svg, wires };
}
export function BenchWires({ active }: { active?: string }) {
  const { svg, wires } = useBenchWires();
  return (
    <svg
      ref={svg}
      data-slot="workbench-wires"
      className="pointer-events-none absolute inset-0 hidden size-full overflow-visible text-(--wb-blue) @min-[720px]:block"
      aria-hidden
      strokeLinecap="round"
      fill="none"
    >
      {wires.map((w) => {
        const lit = active === w.id;
        return (
          <g key={w.id} data-active={lit ? w.id : undefined} stroke="currentColor">
            <path d={w.path} strokeWidth="1.25" opacity={lit ? 0.55 : 0.2} />
            {lit && (
              <path
                data-slot="workbench-light"
                d={w.path}
                strokeWidth="1.8"
                pathLength="1"
                strokeDasharray=".28 1.1"
              />
            )}
            <circle
              cx={w.from.x}
              cy={w.from.y}
              r={3.2}
              strokeWidth={1.4}
              strokeOpacity={lit ? 1 : 0.38}
              className="fill-card"
            />
            <circle
              cx={w.to.x}
              cy={w.to.y}
              r={3.2}
              strokeWidth={1.4}
              strokeOpacity={lit ? 1 : 0.38}
              className="fill-card"
            />
          </g>
        );
      })}
    </svg>
  );
}
