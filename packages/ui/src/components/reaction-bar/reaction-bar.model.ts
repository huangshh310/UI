/**
 * ReactionBar 的默认文案。
 */
import type { ReactionBarLabels } from "./reaction-bar.types.js";

export const DEFAULT_REACTION_BAR_LABELS: ReactionBarLabels = {
  group: "消息操作",
  itemWithCount: (label, count) => `${label}，${count}`,
};
