import type { GraphNode } from "./agent-graph.types.js";
import type { GraphModel } from "./agent-graph.model.js";
export interface GraphPoint {
  x: number;
  y: number;
  size: number;
  above: boolean;
  lead: boolean;
}
function agentOrbit(agents: GraphNode[], width: number, height: number, small: boolean) {
  const points = new Map<string, GraphPoint>();
  const lead = agents.find((n) => n.lead) ?? agents[0];
  if (!lead) return points;
  points.set(lead.id, {
    x: width / 2,
    y: height / 2,
    size: small ? 42 : 56,
    lead: true,
    above: false,
  });
  const count = agents.length - 1;
  let i = 0;
  for (const n of agents) {
    if (n === lead) continue;
    const angle = ((i++ - 0.5) * 2 * Math.PI) / Math.max(count, 2);
    const x = width * (0.5 + Math.cos(angle) * (small ? 0.216 : 0.18));
    const y = height * (0.5 + Math.sin(angle) * 0.21);
    points.set(n.id, { x, y, size: small ? 34 : 46, lead: false, above: small && y < height / 2 });
  }
  return points;
}
function orbitSlots(count: number, width: number, height: number, small: boolean) {
  const slots = [];
  const radiusX = width / 2 - (small ? 30 : 58),
    radiusY = height / 2 - (small ? 38 : 57);
  for (let i = 0; i < count; i++) {
    const angle = ((i + 0.5) * 2 * Math.PI) / count;
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    const aligned = count === 8;
    const x =
      width / 2 +
      (aligned && Math.abs(dx) < 0.5
        ? Math.sign(dx) * width * (small ? 0.216 : 0.18) * Math.SQRT1_2
        : radiusX * dx);
    const y =
      height / 2 +
      (aligned && Math.abs(dy) < 0.5 ? Math.sign(dy) * height * 0.21 * Math.SQRT1_2 : radiusY * dy);
    slots.push({ x, y, lead: false, above: y < height * 0.26, size: small ? 28 : 34 });
  }
  return slots;
}
function closestSlot(slots: GraphPoint[], target: GraphPoint) {
  let best = 0,
    score = Infinity;
  slots.forEach(({ x, y }, index) => {
    const dx = Math.abs(x - target.x),
      dy = Math.abs(y - target.y);
    const distance = dx + dy + Math.min(dx, dy) * 0.4;
    if (distance < score) {
      score = distance;
      best = index;
    }
  });
  return best;
}
export function graphLayout(
  nodes: readonly GraphNode[],
  model: GraphModel,
  width: number,
  height: number,
  small: boolean,
) {
  const agents = nodes.filter((n) => n.kind === "agent");
  const points = agentOrbit(agents, width, height, small);
  const outer = nodes.filter((n) => n.kind !== "agent");
  const slots = orbitSlots(Math.max(4, Math.ceil(outer.length / 4) * 4), width, height, small);
  const centre = { x: width / 2, y: height / 2, size: 0, lead: false, above: false };
  for (const n of outer) {
    const peers = model.entries.get(n.id)!.peers;
    const target = agents.find((a) => peers.has(a.id) && !points.get(a.id)?.lead);
    const anchor = target ? points.get(target.id)! : centre;
    const index = closestSlot(slots, anchor);
    points.set(n.id, slots.splice(index, 1)[0]!);
  }
  return points;
}
export function graphPath(start: GraphPoint, end: GraphPoint) {
  const { x, y } = start;
  const dx = end.x - x,
    dy = end.y - y;
  const r = Math.min(Math.abs(dx) / 2, Math.abs(dy) / 2, 7);
  const rx = Math.sign(dx) * r,
    ry = Math.sign(dy) * r;
  const midX = x + dx / 2,
    midY = y + dy / 2;
  if (start.lead)
    return ["M", x, y, "V", end.y - ry, "Q", x, end.y, x + rx, end.y, "H", end.x].join(" ");
  if (end.lead)
    return ["M", x, y, "H", end.x - rx, "Q", end.x, y, end.x, y + ry, "V", end.y].join(" ");
  if (Math.abs(dx) > Math.abs(dy))
    return (
      ["M", x, y, "H", midX - rx].join(" ") +
      " " +
      ["Q", midX, y, midX, y + ry, "V", end.y - ry].join(" ") +
      " " +
      ["Q", midX, end.y, midX + rx, end.y, "H", end.x].join(" ")
    );
  return (
    ["M", x, y, "V", midY - ry].join(" ") +
    " " +
    ["Q", x, midY, x + rx, midY, "H", end.x - rx].join(" ") +
    " " +
    ["Q", end.x, midY, end.x, midY + ry, "V", end.y].join(" ")
  );
}
