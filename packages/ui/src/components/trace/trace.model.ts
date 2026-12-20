/**
 * Trace 的默认文案与展开状态推导。
 */
import { useMemo, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { TraceLabels, TraceNode } from "./trace.types.js";

export const DEFAULT_TRACE_LABELS: TraceLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无步骤",
  region: "步骤轨迹",
  pending: "排队中",
  running: "运行中",
  success: "成功",
  failed: "失败",
};

/** 收集节点级 defaultExpanded 标记（含后代） */
const collectDefaultExpanded = (nodes: readonly TraceNode[], sink: Set<string>) => {
  for (const node of nodes) {
    if (node.defaultExpanded) sink.add(node.id);
    if (node.children) collectDefaultExpanded(node.children, sink);
  }
};

interface ExpandedOptions {
  nodes: readonly TraceNode[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
}

/**
 * 展开集合的受控与非受控管理。
 * 用户首次切换前，非受控初值随数据推导（数据异步到达后节点级 defaultExpanded 仍生效）。
 */
export const useTraceExpanded = ({
  nodes,
  expanded,
  defaultExpanded,
  onExpandedChange,
}: ExpandedOptions) => {
  const [inner, setInner] = useState<string[] | null>(null);
  const initial = useMemo(() => {
    const sink = new Set(defaultExpanded ?? []);
    collectDefaultExpanded(nodes, sink);
    return [...sink];
  }, [nodes, defaultExpanded]);
  const current = expanded ?? inner ?? initial;

  const toggle = (id: string) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    if (expanded === undefined) setInner(next);
    onExpandedChange?.(next);
  };

  return { isExpanded: (id: string) => current.includes(id), toggle };
};
