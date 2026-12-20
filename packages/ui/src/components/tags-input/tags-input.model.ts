/**
 * TagsInput 的默认文案。
 */
import type { TagsInputLabels } from "./tags-input.types.js";

export const DEFAULT_TAGS_INPUT_LABELS: TagsInputLabels = {
  placeholder: "输入后按 Enter 添加",
  removeTag: (tag) => `移除标签 ${tag}`,
  clearAll: "清空全部标签",
  maxReached: (max) => `最多添加 ${max} 个标签`,
  duplicate: "标签已存在",
  invalid: "标签不符合要求",
};
