import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentFlameGraphLabels,
  FlameMetric,
  FlameNode,
  FlameStatus,
} from "./agent-flame-graph.types.js";

export const FLAME_METRICS: readonly FlameMetric[] = ["time", "tokens", "cost"];

export const DEFAULT_AGENT_FLAME_GRAPH_LABELS: AgentFlameGraphLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用记录",
  title: "调用分析",
  root: "运行",
  metrics: { time: "耗时", tokens: "Token", cost: "费用" },
  kinds: { agent: "智能体", llm: "模型调用", tool: "工具调用" },
  states: { running: "运行中", done: "已完成", failed: "失败" },
  tokens: (formatted) => `${formatted} tokens`,
  live: "实时",
  metricGroup: "调用块宽度",
  path: "调用路径",
  search: "搜索调用",
  searchPlaceholder: "搜索",
  clearSearch: "清除搜索",
  zoomHint: "点击调用块放大",
  matches: (count, metric, share) => `${count} 项 · ${metric} ${share}%`,
  callStack: "调用栈",
  noUsage: "暂无可显示的用量",
  totalTime: "总耗时",
  selfTime: "自身耗时",
  cost: "费用",
  retry: "重试",
  retryShortcut: "或按",
};
export const dollarCost = (value: number) => `$${value.toFixed(value > 0 && value < 0.01 ? 3 : 2)}`;
export function flameTime(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 10000) return `${(ms / 1000).toFixed(1)}s`;
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}
export function flameTokens(value: number) {
  if (value < 1000) return String(Math.round(value));
  const [unit, divisor] = value >= 1e6 ? (["M", 1e6] as const) : (["K", 1000] as const);
  return `${Number((value / divisor).toFixed(1))}${unit}`;
}
export type FlameFormats = Record<FlameMetric, (amount: number) => string>;
export interface FlameFrame {
  node: FlameNode;
  parent: FlameFrame | null;
  children: FlameFrame[];
  status: FlameStatus;
  time: number;
  tokens: number;
  cost: number;
}
function quantity(value: number | undefined) {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : 0;
}
function buildFrame(node: FlameNode, parent: FlameFrame | null, now: number) {
  const frame: FlameFrame = {
    node,
    parent,
    children: [],
    status: node.status ?? (node.end === undefined ? "running" : "done"),
    time: quantity((node.end ?? now) - node.start),
    tokens: quantity(node.tokens),
    cost: quantity(node.cost),
  };
  for (const child of node.children ?? []) {
    const next = buildFrame(child, frame, now);
    frame.children.push(next);
    frame.tokens += next.tokens;
    frame.cost += next.cost;
    if (node.end === undefined)
      frame.time = Math.max(frame.time, child.start + next.time - node.start);
  }
  return frame;
}
export const flameRoot = (node: FlameNode, now: number) => buildFrame(node, null, now);
export function flamePath(root: FlameFrame, id: string | null): FlameFrame[] {
  if (id === null || root.node.id === id) return [root];
  for (const child of root.children) {
    const path = flamePath(child, id);
    if (path.length) return [root, ...path];
  }
  return [];
}

// 并行调用只扣除一次重叠区间，子调用超出父级的部分不计入。
function coveredTime(root: FlameFrame, frames: readonly FlameFrame[]) {
  const ranges: { start: number; end: number }[] = [];
  for (const frame of frames) {
    const start = Math.max(root.node.start, frame.node.start);
    const end = Math.min(root.node.start + root.time, frame.node.start + frame.time);
    if (end <= start) continue;
    let i = ranges.length;
    while (i > 0 && ranges[i - 1]!.start > start) i--;
    ranges.splice(i, 0, { start, end });
  }
  let edge = root.node.start;
  let covered = 0;
  for (const { start, end } of ranges) {
    covered += Math.max(0, end - Math.max(edge, start));
    edge = Math.max(edge, end);
  }
  return covered;
}
export const flameSelf = (frame: FlameFrame) =>
  Math.max(0, frame.time - coveredTime(frame, frame.children));
function includesQuery(node: FlameNode, term: string) {
  if (node.name.toLowerCase().includes(term)) return true;
  return (
    node.kind !== "agent" &&
    [node.model, node.tool, node.detail].some((value) => value?.toLowerCase().includes(term))
  );
}
export function flameSearch(root: FlameFrame, query: string, metric: FlameMetric) {
  const term = query.trim().toLowerCase();
  if (!term) return null;
  const matches = new Set<string>();
  const branches: FlameFrame[] = [];
  function visit(frame: FlameFrame, inside: boolean) {
    const hit = includesQuery(frame.node, term);
    if (hit) {
      matches.add(frame.node.id);
      if (!inside) branches.push(frame);
    }
    for (const child of frame.children) visit(child, inside || hit);
  }
  visit(root, false);
  const value =
    metric === "time"
      ? coveredTime(root, branches)
      : branches.reduce((sum, f) => sum + f[metric], 0);
  const share = root[metric] ? Math.round((100 * value) / root[metric]) : 0;
  return { matches, share };
}

export interface FlameBlock {
  frame: FlameFrame;
  left: number;
  width: number;
  row: number;
  ancestor: boolean;
}
function flameRange(value: number, metric: FlameMetric, live: boolean) {
  const scale = value * (live ? 1.08 : 1) || 1;
  const steps =
    metric === "time"
      ? [
          1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000,
          300000, 600000, 900000, 1800000, 3600000,
        ]
      : [];
  const base = 10 ** Math.floor(Math.log10(scale / 7));
  const step =
    steps.find((size) => size * 7 >= scale) ??
    [base, 2 * base, 5 * base, 10 * base].find((size) => size * 7 >= scale)!;
  const ticks = Array.from({ length: Math.ceil((0.95 * scale) / step) }, (_, i) => i * step);
  return { scale, ticks };
}
export function flameLayout(root: FlameFrame, zoom: string | null, metric: FlameMetric) {
  const path = flamePath(root, zoom);
  if (!path.length) path.push(root);
  const scope = path[path.length - 1]!;
  const live = scope.status === "running" && metric === "time";
  const { scale, ticks } = flameRange(scope[metric], metric, live);
  const blocks: FlameBlock[] = [];
  for (const frame of path.slice(0, -1))
    blocks.push({ frame, row: blocks.length, left: 0, width: 1, ancestor: true });
  const place = (frame: FlameFrame, left: number, row: number): number => {
    const width = Math.min(frame[metric] / scale, 1 - left);
    if (width <= 0 && frame !== scope) return row - 1;
    blocks.push({ frame, row, left, width, ancestor: false });
    let next = left;
    let deepest = row;
    for (const child of frame.children) {
      const start =
        metric === "time" ? Math.max(left, (child.node.start - scope.node.start) / scale) : next;
      const level = start < next - 1e-9 ? deepest + 1 : row + 1;
      deepest = Math.max(deepest, place(child, start, level));
      next = Math.max(next, start + child[metric] / scale);
    }
    return deepest;
  };
  const depth = place(scope, 0, path.length - 1) + 1;
  return { path, scope, blocks, depth, scale, ticks, live };
}
export type FlameLayout = ReturnType<typeof flameLayout>;
