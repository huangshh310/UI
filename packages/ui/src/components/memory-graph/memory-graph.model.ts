import { useState } from "react";
import type { Memory, MemoryGraphProps, MemoryTool } from "./memory-graph.types.js";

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

export function isOutdated(memory: Memory, memories: readonly Memory[]) {
  return Boolean(memory.outdated || memories.some((item) => item.replaces === memory.id));
}

export function toolTime(used: number | undefined, now: number | undefined) {
  if (used === undefined || !Number.isFinite(used) || now === undefined || !Number.isFinite(now))
    return "";
  const minutes = Math.floor((now - used) / 60000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes} 分钟前`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} 小时前`;
  return `${Math.floor(minutes / 1440)} 天前`;
}

export function nodeSlot(index: number, total: number) {
  return total > 6 && index >= 5 ? 5 : index;
}

const visualOrder = [4, 2, 0, 1, 3, 5];

export function graphNodes(graph: MemoryGraphProps, side: GraphSide, activeIds: Set<string>) {
  const items = side === "memory" ? graph.memories : graph.tools;
  const nodes: GraphNode[] = [];
  for (const slot of visualOrder) {
    const item = items[slot];
    if (!item) continue;
    const base = { slot, side, active: false, disabled: false, outdated: false };
    if (slot === 5 && items.length > 6) {
      const count = items.length - 5;
      const more = side === "memory" ? `另有 ${count} 条记忆` : `另有 ${count} 个工具`;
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

export function graphAnchor(graph: MemoryGraphProps, view: GraphView) {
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

function graphActivity(graph: MemoryGraphProps): Activity {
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
  graph: MemoryGraphProps,
  previous: Activity,
  current: Activity,
  version: number,
): GraphPulse {
  const targets: GraphPulse["targets"] = new Map();
  const messages: string[] = [];
  const sources = new Map<string, string>();
  graph.tools.forEach((tool, index) => {
    const anchor = `tool-${nodeSlot(index, graph.tools.length)}`;
    if (!tool.disabled) sources.set(tool.id, anchor);
    const connected = !previous.tools.has(tool.id);
    const started = current.using.has(tool.id) && !previous.using.has(tool.id);
    if (connected) messages.push(`已连接${tool.name}`);
    if (started) messages.push(`正在使用${tool.name}`);
    if (connected || started) targets.set(anchor, "outgoing");
  });
  let learning = false;
  graph.memories.forEach((memory, index) => {
    const learned = !previous.memories.has(memory.id);
    const recalled = current.recalling.has(memory.id) && !previous.recalling.has(memory.id);
    if (!learned && !recalled) return;
    if (learned) learning = true;
    messages.push(`${learned ? "已记住" : "正在回忆"}${memory.text}`);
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

export function useGraphActivity(graph: MemoryGraphProps) {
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
