import type { GraphCall, GraphNode, AgentGraphProps } from "./agent-graph.types.js";
export function graphKey(a: string, b: string) {
  return JSON.stringify(a < b ? [a, b] : [b, a]);
}
export interface GraphEntry {
  node: GraphNode;
  peers: Set<string>;
  sent: Map<string, number>;
  count: number;
  recent: GraphCall[];
}
export interface GraphLink {
  key: string;
  a: string;
  b: string;
  heat: number;
}
function trackCall(entry: GraphEntry, call: GraphCall, recent: boolean) {
  if (recent) entry.count++;
  if (entry.recent.length < 4) entry.recent.push(call);
}
export function graphModel(
  nodes: readonly GraphNode[],
  calls: readonly GraphCall[],
  edges: NonNullable<AgentGraphProps["edges"]>,
  now: number,
  heatWindow: number,
) {
  const entries = new Map<string, GraphEntry>();
  const links = new Map<string, GraphLink>();
  let total = 0,
    peak = 1;
  for (const node of nodes)
    entries.set(node.id, { node, peers: new Set(), sent: new Map(), recent: [], count: 0 });
  function connect(a: string, b: string) {
    const key = graphKey(a, b);
    let link = links.get(key);
    if (link) return link;
    const source = entries.get(a),
      target = entries.get(b);
    if (!source || !target || a === b) return;
    source.peers.add(b);
    target.peers.add(a);
    link = { key, a, b, heat: 0 };
    links.set(key, link);
    return link;
  }
  for (const [a, b] of edges) connect(a, b);
  for (let i = calls.length - 1; i >= 0; i--) {
    const call = calls[i]!;
    const age = now - call.at;
    const link = connect(call.from, call.to);
    if (!link || age < 0) continue;
    const source = entries.get(call.from)!;
    if (age < heatWindow) peak = Math.max(peak, ++link.heat);
    if (age < 60000) {
      total++;
      source.sent.set(call.to, (source.sent.get(call.to) ?? 0) + 1);
    }
    trackCall(source, call, age < 60000);
    trackCall(entries.get(call.to)!, call, age < 60000);
  }
  return { entries, links, total, peak };
}
export type GraphModel = ReturnType<typeof graphModel>;
