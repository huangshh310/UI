/**
 * InlineDiff 的默认文案与草稿推导。
 */
import type { DiffSegment, InlineDiffChoice, InlineDiffLabels } from "./inline-diff.types.js";

export const DEFAULT_INLINE_DIFF_LABELS: InlineDiffLabels = {
  blank: "空白",
  describeDelete: (removed) => `删除“${removed}”`,
  describeInsert: (inserted) => `插入“${inserted}”`,
  describeReplace: (removed, inserted) => `替换：“${removed}” → “${inserted}”`,
  suggestion: (index, total, description) =>
    `第 ${index + 1} 条建议，共 ${total} 条。${description}`,
  keyboardHint: "按 Y 采纳，按 N 拒绝",
  pendingCount: "条建议",
  previous: "上一条建议",
  next: "下一条建议",
  acceptAll: "全部采纳",
  rejectAll: "全部拒绝",
  allReviewed: "已审阅全部修改",
  undo: "撤销",
  accept: "采纳",
  reject: "拒绝",
  announceDecision: (choice, count, index) =>
    `已${choice === "accepted" ? "采纳" : "拒绝"}${index === null ? `${count} 条建议` : `第 ${index + 1} 条建议`}`,
  announceUndo: "已撤销",
  announceReset: "已重置",
  announceRemaining: (count) => (count ? `还剩 ${count} 条建议` : "已审阅全部修改"),
  announce: (action, summary) => `${action}，${summary}`,
};

/** 把决定数组补齐或截断到建议数量 */
export const normalizeChoices = (
  choices: readonly InlineDiffChoice[] | undefined,
  count: number,
): InlineDiffChoice[] => Array.from({ length: count }, (_, i) => choices?.[i] ?? null);

/** 待审建议的编号 */
export const pendingOf = (choices: readonly InlineDiffChoice[]) =>
  choices.flatMap((choice, i) => (choice === null ? [i] : []));

/** 按决定拼出草稿：采纳取改写，拒绝或待审保留原文 */
export function readDraft(segments: readonly DiffSegment[], choices: readonly InlineDiffChoice[]) {
  let i = 0;
  return segments
    .map((s) => {
      if (s.type === "equal") return s.text;
      return choices[i++] === "accepted" ? s.insert : s.remove;
    })
    .join("");
}
