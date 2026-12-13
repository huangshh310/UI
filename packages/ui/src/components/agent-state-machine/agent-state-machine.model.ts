import type { MachineState, MachineTransition } from "./agent-state-machine.types.js";

export function machineTime(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return seconds < 60
    ? `${seconds} 秒`
    : `${Math.floor(seconds / 60)} 分 ${String(seconds % 60).padStart(2, "0")} 秒`;
}
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
export const machineCount = (n: number, short = false) =>
  `${short && n >= 10000 ? compact.format(n) : n.toLocaleString("en-US")}×`;
const numberOf = (n: number | undefined) =>
  n !== undefined && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
export type MachineNode = {
  state: MachineState;
  key: string;
  col: number;
  row: number;
  x: number;
  y: number;
  visits: number;
  time: string;
  exits: MachineEdge[];
  total: number;
};
export type MachineEdge = {
  transition: MachineTransition;
  key: string;
  from: MachineNode;
  to: MachineNode;
  count: number;
};

function makeNodes(states: readonly MachineState[], format: (ms: number) => string) {
  const nodes = new Map<string, MachineNode>();
  for (const state of states) {
    if (nodes.has(state.id)) continue;
    const time =
      state.time !== undefined && Number.isFinite(state.time)
        ? format(Math.max(0, state.time))
        : "";
    nodes.set(state.id, {
      state,
      key: `node:${state.id}`,
      col: 0,
      row: 0,
      x: 0,
      y: 0,
      visits: numberOf(state.visits),
      time,
      exits: [],
      total: 0,
    });
  }
  return nodes;
}
function makeEdges(nodes: Map<string, MachineNode>, transitions: readonly MachineTransition[]) {
  const edges = new Map<string, MachineEdge>();
  for (const transition of transitions) {
    const from = nodes.get(transition.from),
      to = nodes.get(transition.to);
    const key =
      transition.id === undefined
        ? `path:${JSON.stringify([transition.from, transition.to, transition.label])}`
        : `edge:${transition.id}`;
    if (!from || !to || edges.has(key)) continue;
    const count = numberOf(transition.count);
    const edge = { transition, key, from, to, count };
    edges.set(key, edge);
    from.exits.push(edge);
    from.total += count;
  }
  return Array.from(edges.values());
}

function placeNodes(nodes: MachineNode[]) {
  const used = new Set<string>();
  let last = -1,
    bottom = 0;
  function place(node: MachineNode, col: number) {
    node.col = numberOf(node.state.col ?? col);
    node.row = numberOf(node.state.row);
    while (used.has(`${node.col}:${node.row}`)) node.row++;
    used.add(`${node.col}:${node.row}`);
    last = Math.max(last, node.col);
    bottom = Math.max(bottom, node.row);
  }
  const visited = new Set<MachineNode>();
  function visit(start: MachineNode) {
    place(start, last + 1);
    visited.add(start);
    const queue = [start];
    for (const node of queue) {
      for (const { to } of node.exits) {
        if (visited.has(to)) continue;
        place(to, node.col + 1);
        visited.add(to);
        queue.push(to);
      }
    }
  }
  for (const start of nodes) if (!visited.has(start)) visit(start);
  return { last, bottom };
}

export function machineLayout(
  states: readonly MachineState[],
  transitions: readonly MachineTransition[],
  width: number,
  format: (ms: number) => string,
) {
  const map = makeNodes(states, format),
    edges = makeEdges(map, transitions);
  const nodes = Array.from(map.values());
  const { last, bottom } = placeNodes(nodes);
  const outer = edges.some(
    (e) => e.from === e.to || e.from.col > e.to.col || e.to.col - e.from.col > 1,
  );
  const inset = outer ? 82 : 28;
  const available = Math.max(width, 242 + last * 184);
  const step = (available - 242) / Math.max(last, 1);
  for (const node of nodes) {
    node.x = last ? 141 + step * node.col : available / 2 + 20;
    node.y = inset + 29 + 116 * node.row;
  }
  const low = edges.some((e) => e.from.col > e.to.col && Math.max(e.from.row, e.to.row) > 0);
  const height = inset + bottom * 116 + 58 + (low ? 76 : 40);
  return { nodes, edges, map, width: available, height, scale: width / available };
}
export type MachineLayout = ReturnType<typeof machineLayout>;
