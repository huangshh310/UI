import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  ContextMapBlock,
  ContextMapCompaction,
  ContextMapLabels,
  ContextMapView,
} from "./context-map.types.js";

export interface ContextMapDisplay {
  labels: ContextMapLabels;
  formatValue: (tokens: number) => string;
}

export const DEFAULT_CONTEXT_MAP_LABELS: ContextMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "上下文",
  usageAria: "上下文占用",
  treemapAria: "上下文占用图",
  viewBefore: "合并前",
  viewAfter: "合并后",
  freeLabel: "空闲",
  freeKind: "可用空间",
  outcomeKept: "已保留",
  outcomeSummarized: "已汇总",
  outcomeRemoved: "已移除",
  statKept: (count) => `保留 ${count} 项`,
  statSummarized: (count) => `汇总 ${count} 项`,
  statRemoved: (count) => `移除 ${count} 项`,
  saved: (tokens) => `已节省 ${tokens}`,
  notCompacted: "尚未压缩，压缩后可在此对比前后用量。",
  tokensUsage: (amount, percentage) => `${amount} tokens · ${percentage}%`,
  tileAria: (label, amount, category, percentage, kind) =>
    `${label} ${amount} · ${category}，${percentage}%${kind ? `，${kind}` : ""}`,
  kinds: {
    system: "系统提示",
    tools: "工具",
    memory: "记忆",
    file: "文件",
    chat: "对话",
    result: "工具结果",
    summary: "摘要",
  },
};

export interface TreemapRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// 按输入顺序寻找最接近一半面积的分界，避免某一轮用量变化导致相邻色块交换位置。
export function layoutTreemap(values: number[], aspect: number): TreemapRect[] {
  const offsets = [0];
  for (const value of values) offsets.push(offsets.at(-1)! + value);
  const rects: TreemapRect[] = [];
  function divide(start: number, end: number, rect: TreemapRect) {
    if (end - start === 1) {
      rects.push(rect);
      return;
    }
    const { x, y, w, h } = rect;
    const half = (offsets[start]! + offsets[end]!) / 2;
    let cut = start + 1;
    while (cut + 1 < end && (offsets[cut]! + offsets[cut + 1]!) / 2 < half) cut++;
    const ratio = (offsets[cut]! - offsets[start]!) / (offsets[end]! - offsets[start]!);
    if (w * aspect >= h) {
      const width = w * ratio;
      divide(start, cut, { x, y, w: width, h });
      divide(cut, end, { x: x + width, y, w: w - width, h });
    } else {
      const height = h * ratio;
      divide(start, cut, { x, y, w, h: height });
      divide(cut, end, { x, y: y + height, w, h: h - height });
    }
  }
  if (values.length) divide(0, values.length, { x: 0, y: 0, w: 100, h: 100 });
  return rects;
}

export const sumContextTokens = (blocks: ContextMapBlock[]): number =>
  blocks.reduce((sum, block) => sum + Math.max(0, block.tokens), 0);

export const selectContextBlocks = (
  blocks: ContextMapBlock[],
  compaction: ContextMapCompaction | null | undefined,
  view: ContextMapView,
): ContextMapBlock[] => (compaction ? compaction[view] : blocks);

export const compactionSaved = (compaction: ContextMapCompaction): number =>
  compaction.saved ??
  Math.max(0, sumContextTokens(compaction.before) - sumContextTokens(compaction.after));

export const formatContextMapTokens = (tokens: number): string => {
  if (tokens < 1000) return String(tokens);
  const thousands = tokens / 1000;
  return `${Number(thousands.toFixed(thousands >= 100 ? 0 : 1))}k`;
};

export const contextUsageTone = (percent: number): "ok" | "warning" | "critical" => {
  if (percent >= 98) return "critical";
  if (percent >= 85) return "warning";
  return "ok";
};
