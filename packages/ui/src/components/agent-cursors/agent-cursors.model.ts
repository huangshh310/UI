import type { DocBlock, DocSuggestion } from "./agent-cursors.types.js";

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
