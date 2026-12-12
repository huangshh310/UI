/**
 * ContextMap 的纯计算：矩形树图布局与 token 格式化。
 */
import type { ContextMapBlock, ContextMapCompaction, ContextMapView } from "./context-map.types.js";

export interface TreemapEntry {
  id: string;
  value: number;
}

export interface TreemapRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * 递归对半切分布局：每次沿长边把剩余块分成面积接近两组，交替切换切分方向。
 * 输入按面积从大到小排序后，结果接近方形且大块优先占据主位。
 */
export const layoutTreemap = (entries: TreemapEntry[]): TreemapRect[] => {
  if (entries.length === 0) return [];
  const safe = entries.map((entry) => ({ ...entry, value: Math.max(entry.value, 0) }));
  const total = safe.reduce((sum, entry) => sum + entry.value, 0);
  const normalized = total > 0 ? safe : safe.map((entry) => ({ ...entry, value: 1 }));
  const result: TreemapRect[] = [];

  const build = (
    items: typeof normalized,
    x: number,
    y: number,
    w: number,
    h: number,
    vertical: boolean,
  ) => {
    if (items.length === 0) return;
    if (items.length === 1) {
      result.push({ id: items[0]!.id, x, y, w, h });
      return;
    }
    const sum = items.reduce((acc, item) => acc + item.value, 0);
    let acc = 0;
    let split = 1;
    for (let i = 0; i < items.length - 1; i += 1) {
      acc += items[i]!.value;
      split = i + 1;
      if (acc >= sum / 2) break;
    }
    const first = items.slice(0, split);
    const second = items.slice(split);
    const firstSum = first.reduce((sub, item) => sub + item.value, 0);
    const ratio = sum > 0 ? firstSum / sum : first.length / items.length;
    if (vertical) {
      build(first, x, y, w * ratio, h, !vertical);
      build(second, x + w * ratio, y, w * (1 - ratio), h, !vertical);
    } else {
      build(first, x, y, w, h * ratio, !vertical);
      build(second, x, y + h * ratio, w, h * (1 - ratio), !vertical);
    }
  };

  build(normalized, 0, 0, 100, 100, true);
  return result;
};

export const sortBlocksByTokens = (blocks: ContextMapBlock[]): ContextMapBlock[] =>
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 目标为 ES2022，克隆后使用 sort 保持兼容
  [...blocks].sort((a, b) => b.tokens - a.tokens);

export const sumContextTokens = (blocks: ContextMapBlock[]): number =>
  blocks.reduce((sum, block) => sum + block.tokens, 0);

/** 合并对照存在时按视图取块，否则始终展示原始块 */
export const selectContextBlocks = (
  blocks: ContextMapBlock[],
  compaction: ContextMapCompaction | undefined,
  view: ContextMapView,
): ContextMapBlock[] => {
  if (!compaction) return blocks;
  return view === "before" ? compaction.before : compaction.after;
};

/** 合并节省量：显式值优先，否则按前后差值计算 */
export const compactionSaved = (compaction: ContextMapCompaction): number =>
  compaction.saved ??
  Math.max(0, sumContextTokens(compaction.before) - sumContextTokens(compaction.after));

export const formatContextTokens = (tokens: number): string => {
  if (tokens >= 1000) {
    const thousands = tokens / 1000;
    return Number.isInteger(thousands) ? `${thousands}k` : `${thousands.toFixed(1)}k`;
  }
  return `${tokens}`;
};

export const contextUsageTone = (percent: number): "ok" | "warning" | "critical" => {
  if (percent >= 90) return "critical";
  if (percent >= 70) return "warning";
  return "ok";
};
