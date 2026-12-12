import type { CrewAgent } from "./agent-crew.types.js";

export const crewRatio = (agent: CrewAgent) => Math.min(1, Math.max(0, agent.context || 0));
export const crewLimit = (agent: CrewAgent) =>
  Number.isFinite(agent.contextLimit) && agent.contextLimit! > 0 ? agent.contextLimit! : 0;
export const crewTokens = (agent: CrewAgent) => Math.round(crewRatio(agent) * crewLimit(agent));
export const compactCrewTokens = (n: number) => {
  if (n < 1000) return String(n);
  if (n < 999500) return `${Math.round(n / 1000)}k`;
  return `${Math.round(n / 100000) / 10}M`;
};

export interface CrewNode {
  agent: CrewAgent;
  parent: CrewNode | undefined;
  index: number;
  depth: number;
  branch: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

const placeNode = (
  agent: CrewAgent,
  parent: CrewNode | undefined,
  index: number,
  branch: number,
): CrewNode => {
  const depth = parent ? parent.depth + 1 : 0;
  return {
    agent,
    parent,
    index,
    depth,
    branch,
    x: 0,
    y: 0,
    width: 0,
    height: depth > 1 ? 82 : 116,
  };
};

const placeChild = (node: CrewNode, parent: CrewNode, wide: boolean) => {
  const inset = Math.min(28, Math.max(0, parent.width - 176));
  node.x = parent.x + inset;
  node.width = parent.width - (wide && node.depth === 2 ? 0 : inset);
};

// 每列保留一个子卡缩进，一级卡片以主卡为中心排列。
export const layoutCrew = (root: CrewAgent, width: number) => {
  const count = root.children?.length ?? 0;
  const wide = width >= Math.max(480, 244 * count - 8);
  const nodes: CrewNode[] = [];
  const byId = new Map<string, CrewNode>();
  const lead = placeNode(root, undefined, 0, 0);
  lead.width = wide ? 208 : width;
  if (wide) lead.x = (width - lead.width - (count ? 28 : 0)) / 2;
  const visit = (node: CrewNode): number => {
    nodes.push(node);
    byId.set(node.agent.id, node);
    const bottom = node.y + node.height;
    let end = bottom;
    const children = node.agent.children ?? [];
    for (const [i, agent] of children.entries()) {
      const child = placeNode(agent, node, nodes.length, node === lead ? i + 1 : node.branch);
      if (wide && node === lead) {
        child.x = lead.x + 244 * (i - (count - 1) / 2);
        child.y = bottom + 40;
        child.width = 208;
      } else {
        placeChild(child, node, wide);
        child.y = end + 10;
      }
      end = Math.max(end, visit(child));
    }
    return end;
  };
  const height = visit(lead);
  return { nodes, byId, height, wide };
};
export type CrewLayout = ReturnType<typeof layoutCrew>;

export const crewRoute = (from: CrewNode, to: CrewNode) => {
  const up: CrewNode[] = [];
  const down: CrewNode[] = [];
  let a = from;
  let b = to;
  while (a !== b) {
    if (a.depth >= b.depth) {
      up.push(a);
      a = a.parent!;
    } else {
      down.unshift(b);
      b = b.parent!;
    }
  }
  return { up, down };
};
