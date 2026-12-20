import { useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  Memory,
  MemoryGraphBaseProps,
  MemoryGraphData,
  MemoryGraphLabels,
  MemoryTool,
} from "./memory-graph.types.js";

export type GraphSide = "memory" | "tool";
export type GraphView =
  { kind: GraphSide; id: string } | { kind: "more"; side: GraphSide } | { kind: "agent" };

export interface GraphNode {
  view: GraphView;
  side: GraphSide;
  slot: number;
  memory?: Memory;
  tool?: MemoryTool;
  more?: string;
  active: boolean;
  disabled: boolean;
  outdated: boolean;
}

/** 已解析数据与文案后的运行时图谱配置 */
export interface GraphRuntime
  extends
    MemoryGraphData,
    Pick<
      MemoryGraphBaseProps,
      | "using"
      | "recalling"
      | "title"
      | "now"
      | "formatDate"
      | "catalog"
      | "selectedMemoryId"
      | "defaultSelectedMemoryId"
      | "onSelect"
      | "onToggle"
      | "onForget"
      | "onAddTool"
      | "onAddFiles"
    > {
  labels: MemoryGraphLabels;
}

export const DEFAULT_MEMORY_GRAPH_LABELS: MemoryGraphLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "记忆与工具",
  agentTitle: (agentName) => `${agentName}的记忆与工具`,
  memoryCount: (count) => `${count} 条记忆`,
  toolCount: (count) => `${count} 个工具`,
  moreMemories: (count) => `另有 ${count} 条记忆`,
  moreTools: (count) => `另有 ${count} 个工具`,
  memoriesHeading: "记忆",
  toolsHeading: "工具",
  learning: "正在学习新记忆",
  usingTools: (names) => `正在使用${names}`,
  recallingCount: (count) => `正在回忆 ${count} 条记忆`,
  connectedTool: (name) => `已连接${name}`,
  usingTool: (name) => `正在使用${name}`,
  learnedMemory: (text) => `已记住${text}`,
  recallingMemory: (text) => `正在回忆${text}`,
  justNow: "刚刚",
  minutesAgo: (minutes) => `${minutes} 分钟前`,
  hoursAgo: (hours) => `${hours} 小时前`,
  daysAgo: (days) => `${days} 天前`,
  disabled: "已停用",
  recalling: "回忆中",
  outdated: "已过时",
  using: "使用中",
  active: "活动中",
  addResourceHint: "添加文件或工具",
  addResourceTitle: (agentName) => `为${agentName}添加资源`,
  memoryBadge: "记忆",
  relationFromTool: "来自此工具",
  relationUpdatedTo: "更新为",
  relationReplaces: "替代了",
  relationRelated: "关联记忆",
  relationSourceTool: "来源工具",
  learnedAt: (date) => `记录于 ${date}`,
  lastUsedAt: (date) => `上次使用 ${date}`,
  memoryUses: (count) => `使用 ${count} 次`,
  toolCalls: (count) => `调用 ${count} 次`,
  forget: "遗忘",
  enableMemory: "使用这条记忆",
  allowToolAccess: "允许访问",
  moreMemoriesTitle: "更多记忆",
  moreToolsTitle: "更多工具",
  noMoreItems: "暂无更多内容",
  entryRemoved: "该条目已移除",
  close: "关闭",
  addFilesLabel: "添加文件",
  dropFiles: "拖放文件",
  or: "或",
  chooseFiles: "选择文件",
  connect: "连接",
  connectTools: "连接工具",
  allToolsConnected: "目录中的工具均已连接",
  noToolsAvailable: "暂无可连接的工具",
};

export function mergeMemoryGraphLabels(custom?: Partial<MemoryGraphLabels>): MemoryGraphLabels {
  return custom ? { ...DEFAULT_MEMORY_GRAPH_LABELS, ...custom } : DEFAULT_MEMORY_GRAPH_LABELS;
}

export function isOutdated(memory: Memory, memories: readonly Memory[]) {
  return Boolean(memory.outdated || memories.some((item) => item.replaces === memory.id));
}

export function toolTime(
  used: number | undefined,
  now: number | undefined,
  labels: MemoryGraphLabels,
) {
  if (used === undefined || !Number.isFinite(used) || now === undefined || !Number.isFinite(now))
    return "";
  const minutes = Math.floor((now - used) / 60000);
  if (minutes < 1) return labels.justNow;
  if (minutes < 60) return labels.minutesAgo(minutes);
  if (minutes < 1440) return labels.hoursAgo(Math.floor(minutes / 60));
  return labels.daysAgo(Math.floor(minutes / 1440));
}

export function nodeSlot(index: number, total: number) {
  return total > 6 && index >= 5 ? 5 : index;
}

const visualOrder = [4, 2, 0, 1, 3, 5];

export function graphNodes(graph: GraphRuntime, side: GraphSide, activeIds: Set<string>) {
  const items = side === "memory" ? graph.memories : graph.tools;
  const nodes: GraphNode[] = [];
  for (const slot of visualOrder) {
    const item = items[slot];
    if (!item) continue;
    const base = { slot, side, active: false, disabled: false, outdated: false };
    if (slot === 5 && items.length > 6) {
      const count = items.length - 5;
      const more =
        side === "memory" ? graph.labels.moreMemories(count) : graph.labels.moreTools(count);
      nodes.push({
        ...base,
        view: { kind: "more", side },
        more,
        active: items.some((entry, i) => i >= 5 && activeIds.has(entry.id)),
      });
      continue;
    }
    const memory = side === "memory" ? graph.memories[slot] : undefined;
    nodes.push({
      ...base,
      view: { kind: side, id: item.id },
      memory,
      tool: side === "tool" ? graph.tools[slot] : undefined,
      active: activeIds.has(item.id),
      disabled: Boolean(item.disabled),
      outdated: memory ? isOutdated(memory, graph.memories) : false,
    });
  }
  return nodes;
}

export function graphAnchor(graph: GraphRuntime, view: GraphView) {
  if (view.kind === "agent") return "agent";
  if (view.kind === "more") {
    const items = view.side === "memory" ? graph.memories : graph.tools;
    return items.length > 6 ? `${view.side}-5` : null;
  }
  const items = view.kind === "memory" ? graph.memories : graph.tools;
  const index = items.findIndex((item) => item.id === view.id);
  return index < 0 ? null : `${view.kind}-${nodeSlot(index, items.length)}`;
}

interface Activity {
  memories: Set<string>;
  tools: Set<string>;
  using: Set<string>;
  recalling: Set<string>;
}

export interface GraphPulse {
  learning?: boolean;
  targets: Map<string, "incoming" | "delayed" | "outgoing">;
  message: string;
  version: number;
}

function graphActivity(graph: GraphRuntime): Activity {
  const using = new Set(graph.using);
  const recalling = new Set(graph.recalling);
  const memories = new Set<string>();
  const tools = new Set<string>();
  for (const memory of graph.memories) {
    memories.add(memory.id);
    if (memory.disabled) recalling.delete(memory.id);
  }
  for (const tool of graph.tools) {
    tools.add(tool.id);
    if (tool.disabled) using.delete(tool.id);
  }
  for (const id of using) if (!tools.has(id)) using.delete(id);
  for (const id of recalling) if (!memories.has(id)) recalling.delete(id);
  return { memories, tools, using, recalling };
}

function graphPulse(
  graph: GraphRuntime,
  previous: Activity,
  current: Activity,
  version: number,
): GraphPulse {
  const targets: GraphPulse["targets"] = new Map();
  const messages: string[] = [];
  const sources = new Map<string, string>();
  const { labels } = graph;
  graph.tools.forEach((tool, index) => {
    const anchor = `tool-${nodeSlot(index, graph.tools.length)}`;
    if (!tool.disabled) sources.set(tool.id, anchor);
    const connected = !previous.tools.has(tool.id);
    const started = current.using.has(tool.id) && !previous.using.has(tool.id);
    if (connected) messages.push(labels.connectedTool(tool.name));
    if (started) messages.push(labels.usingTool(tool.name));
    if (connected || started) targets.set(anchor, "outgoing");
  });
  let learning = false;
  graph.memories.forEach((memory, index) => {
    const learned = !previous.memories.has(memory.id);
    const recalled = current.recalling.has(memory.id) && !previous.recalling.has(memory.id);
    if (!learned && !recalled) return;
    if (learned) learning = true;
    messages.push(
      learned ? labels.learnedMemory(memory.text) : labels.recallingMemory(memory.text),
    );
    const via = learned && memory.via && sources.get(memory.via);
    if (via) targets.set(via, "incoming");
    targets.set(`memory-${nodeSlot(index, graph.memories.length)}`, via ? "delayed" : "outgoing");
  });
  return { learning, targets, message: messages.join("，"), version };
}

function sameActivity(a: Activity, b: Activity) {
  for (const key of ["memories", "tools", "using", "recalling"] as const) {
    if (a[key].size !== b[key].size) return false;
    for (const id of a[key]) if (!b[key].has(id)) return false;
  }
  return true;
}

export function useGraphActivity(graph: GraphRuntime) {
  const activity = graphActivity(graph);
  const [state, setState] = useState<{ activity: Activity; pulse: GraphPulse }>({
    activity,
    pulse: { message: "", version: 0, targets: new Map() },
  });
  if (!sameActivity(state.activity, activity)) {
    setState({
      activity,
      pulse: graphPulse(graph, state.activity, activity, state.pulse.version + 1),
    });
  }
  return state;
}
