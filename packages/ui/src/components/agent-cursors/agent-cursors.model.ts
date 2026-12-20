import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentCursorsLabels, DocBlock, DocSuggestion } from "./agent-cursors.types.js";

export const DEFAULT_AGENT_CURSORS_LABELS: AgentCursorsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  untitled: "未命名",
  online: "在线",
  away: "已离开",
  follow: (label) => `跟随${label}`,
  unfollow: (label) => `取消跟随${label}`,
  suggestionsCount: (count) => `${count} 条建议`,
  presentCount: (count) => `${count} 位在线`,
  acceptAll: "全部接受",
  accept: "接受",
  reject: "拒绝",
  suggestionTrigger: (name, removed, inserted) => `${name} 建议：${removed}${inserted}`,
  suggestionTitle: (name) => `${name} 的建议`,
  changeReplace: (removed, inserted) => `将「${removed}」改为「${inserted}」`,
  changeDelete: (removed) => `删除「${removed}」`,
  changeInsert: (inserted) => `添加「${inserted}」`,
  pendingSuggestionsSr: (count, note) => `待处理建议 ${count} 条。${note ?? ""}`,
  commentTrigger: (name) => `${name} 的评论`,
  commentSuffixSr: "的评论",
  resolveComment: "解决评论",
  replyLabel: "回复评论",
  replyPlaceholder: "回复…",
  sendReply: "发送回复",
};

const costFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const defaultCursorCost = (amount: number) => `$${costFormatter.format(amount)}`;

const applyText = (block: DocBlock, change: DocSuggestion) => {
  const value = block.text ?? "";
  const end = change.at + (change.remove ?? 0);
  if (change.at < 0 || end < change.at || end > value.length) return;
  const text = value.slice(0, change.at) + (change.insert ?? "") + value.slice(end);
  return { ...block, text };
};

const replaceInDocument = (
  blocks: readonly DocBlock[],
  change: DocSuggestion,
): DocBlock[] | undefined => {
  for (const [index, block] of blocks.entries()) {
    if (block.id === change.block) {
      const updated = applyText(block, change);
      if (!updated) return;
      const next = blocks.slice();
      next[index] = updated;
      return next;
    }
    if (!block.rows) continue;
    for (const [rowIndex, row] of block.rows.entries()) {
      const cells = replaceInDocument(row, change);
      if (!cells) continue;
      const rows = block.rows.slice();
      rows[rowIndex] = cells;
      const next = blocks.slice();
      next[index] = { ...block, rows };
      return next;
    }
  }
};

const shiftEdits = (
  suggestions: readonly DocSuggestion[],
  change: DocSuggestion,
  end: number,
  delta: number,
) => {
  const pending: DocSuggestion[] = [];
  for (const item of suggestions) {
    if (item.id === change.id) continue;
    if (item.block !== change.block) pending.push(item);
    else if (item.at >= end) pending.push(delta ? { ...item, at: item.at + delta } : item);
    else if (item.at + (item.remove ?? 0) <= change.at) pending.push(item);
  }
  return pending;
};

// 偏移量只针对原文；与已替换片段交叉的建议不再有有效锚点。
export const acceptSuggestion = (
  blocks: readonly DocBlock[],
  suggestions: readonly DocSuggestion[],
  id: string,
) => {
  const change = suggestions.find((item) => item.id === id);
  const next = change && replaceInDocument(blocks, change);
  if (!change || !next) return { blocks: blocks.slice(), suggestions: suggestions.slice() };
  const end = change.at + (change.remove ?? 0);
  const delta = (change.insert?.length ?? 0) - (change.remove ?? 0);
  return { blocks: next, suggestions: shiftEdits(suggestions, change, end, delta) };
};
