import type { CaseModelItem } from "./case-model.types.js";
import type { CaseNode, CaseRun } from "./case-model.run.js";

export interface CasePlace {
  node: CaseNode;
  x: number;
  y: number;
  h: number;
  stage: string;
}
function caseRoute(a: CasePlace, b: CasePlace) {
  const down = b.y > a.y;
  if (a.x === b.x && Math.abs(b.y - a.y) === a.h + 28) {
    const y = a.y + a.h;
    return { x: a.x + 104, y, d: `M${a.x + 104} ${y}V${b.y}`, top: true };
  }
  const right = b.x > a.x,
    sign = right ? 1 : -1;
  const x = a.x + (right ? 208 : 0),
    y = a.y + a.h / 2;
  const end = b.x + (right ? 0 : 208),
    bottom = b.y + b.h / 2;
  const mid = right ? end - 40 : end + 40;
  const turn = down ? 7 : -7;
  const d =
    bottom === y
      ? `M${x} ${y}H${end}`
      : `M${x} ${y} H${mid - sign * 7} q${sign * 7} 0 ${sign * 7} ${turn} V${bottom - turn} q0 ${turn} ${sign * 7} ${turn} H${end}`;
  return { x, y, d, top: false };
}
export function caseLayout(file: CaseModelItem) {
  const positions = new Map<string, CasePlace>();
  let height = 192;
  const columns = file.stages.map((stage, i) => {
    const x = 16 + i * 300;
    let y = 62;
    const place = (node: CaseNode, h: number) => {
      const p = { x: x + 16, y, node, h, stage: stage.label };
      positions.set(node.id, p);
      y += h + 28;
      return p;
    };
    const nodes = [
      ...file.tasks.filter((t) => t.stage === stage.id).map((t) => place(t, 84)),
      ...(file.milestones ?? []).filter((m) => m.stage === stage.id).map((m) => place(m, 34)),
    ];
    height = Math.max(height, y + 14);
    return { stage, x, nodes };
  });
  const links = [];
  const top = new Set<string>();
  for (const p of positions.values())
    for (const id of p.node.entry ?? []) {
      const source = positions.get(id);
      if (!source || source === p) continue;
      const route = caseRoute(source, p);
      if (route.top) top.add(p.node.id);
      links.push({ ...route, source: source.node, target: p.node });
    }
  return { columns, height, links, top, width: Math.max(360, file.stages.length * 300 - 28) };
}
export type CaseLayout = ReturnType<typeof caseLayout>;
export function CaseWires({ layout, run }: { layout: CaseLayout; run: CaseRun }) {
  return (
    <svg
      aria-hidden
      width={layout.width}
      height={layout.height}
      className="pointer-events-none absolute inset-0 overflow-visible"
      fill="none"
      strokeWidth="1.25"
    >
      {layout.links.map(({ source, target, d, x, y }) => {
        if ("kind" in source && source.optional && !run.planned.has(source.id)) return null;
        const ready = run.done.has(source.id);
        return (
          <g
            key={JSON.stringify([source.id, target.id])}
            className={ready ? "text-(--case-blue)" : "text-muted-foreground/45"}
            stroke="currentColor"
          >
            <path d={d} strokeDasharray="2.5 2.5" opacity={0.65} />
            {ready && (
              <path
                data-slot="case-light"
                d={d}
                pathLength={1}
                strokeDasharray=".27 1"
                strokeLinecap="round"
              />
            )}
            <circle cx={x} cy={y} r={3} className="fill-card" />
          </g>
        );
      })}
    </svg>
  );
}
