import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentGraphLabels,
  GraphCall,
  GraphEdge,
  GraphNode,
  GraphNodeKind,
  GraphStatus,
} from "./agent-graph.types.js";

export const DEFAULT_AGENT_GRAPH_LABELS: AgentGraphLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无关系图数据",
  title: "智能体关系图",
  statusWorking: "运行中",
  statusIdle: "空闲",
  statusWaiting: "待确认",
  statusError: "失败",
  statusDone: "已完成",
  kindAgent: "智能体",
  kindTool: "工具",
  kindUser: "用户",
  agentCount: (count) => `${count} 个智能体`,
  toolCount: (count) => `${count} 个工具`,
  callsPerMinute: (count) => `${count} 次/分`,
  recentCallsCount: (count) => `近一分钟 ${count} 次调用`,
  noticeLabel: (status, name) => `${status}：${name}`,
  detailLabel: (name) => `${name}的详情`,
  closeDetail: "关闭详情",
  noCalls: "暂无调用",
  directionSent: "发往",
  directionReceived: "来自",
  callPending: "等待响应",
  callError: "失败",
  callDone: "已响应",
  legendCall: "调用",
  legendResponse: "响应",
  legendWaiting: "待确认",
  legendError: "失败",
  descriptionCost: (cost) => `费用 ${cost}`,
  descriptionCallTarget: (targetName, count) => `调用${targetName} ${count} 次`,
};

export function formatGraphValue(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function graphStateLabel(status: GraphStatus, labels: AgentGraphLabels): string {
  switch (status) {
    case "working":
      return labels.statusWorking;
    case "idle":
      return labels.statusIdle;
    case "waiting":
      return labels.statusWaiting;
    case "error":
      return labels.statusError;
    case "done":
      return labels.statusDone;
  }
}

export function graphKindLabel(kind: GraphNodeKind, labels: AgentGraphLabels): string {
  switch (kind) {
    case "agent":
      return labels.kindAgent;
    case "tool":
      return labels.kindTool;
    case "user":
      return labels.kindUser;
  }
}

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
  edges: readonly GraphEdge[],
  now: number,
  heatWindow: number,
) {
  const entries = new Map<string, GraphEntry>();
  const links = new Map<string, GraphLink>();
  let total = 0;
  let peak = 1;
  for (const node of nodes) {
    entries.set(node.id, { node, peers: new Set(), sent: new Map(), recent: [], count: 0 });
  }
  function connect(a: string, b: string) {
    const key = graphKey(a, b);
    const existing = links.get(key);
    if (existing) return existing;
    const source = entries.get(a);
    const target = entries.get(b);
    if (!source || !target || a === b) return;
    source.peers.add(b);
    target.peers.add(a);
    const link: GraphLink = { key, a, b, heat: 0 };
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
