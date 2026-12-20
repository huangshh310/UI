/**
 * TagsInput 的纯函数：标签规范化、校验与批量添加结果计算。
 */
import type { TagsInputLabels, TagsInputRejection } from "./tags-input.types.js";

export const normalizeTag = (text: string) => text.trim();

export interface TagRules {
  max?: number;
  allowDuplicates: boolean;
  validateTag?: (text: string) => true | string;
}

export const inspectTag = (
  text: string,
  tags: string[],
  { max, allowDuplicates, validateTag }: TagRules,
): TagsInputRejection | null => {
  if (max !== undefined && tags.length >= max) return { text, reason: "max" };
  if (!allowDuplicates && tags.includes(text)) return { text, reason: "duplicate" };
  const verdict = validateTag?.(text);
  if (verdict === true || verdict === undefined) return null;
  return { text, reason: "invalid", message: typeof verdict === "string" ? verdict : undefined };
};

export const calculateAddedTags = (tags: string[], texts: string[], rules: TagRules) => {
  const next = [...tags];
  const accepted: string[] = [];
  const rejected: TagsInputRejection[] = [];
  for (const raw of texts) {
    const text = normalizeTag(raw);
    if (!text) continue;
    const problem = inspectTag(text, next, rules);
    if (problem) rejected.push(problem);
    else {
      next.push(text);
      accepted.push(text);
    }
  }
  return { next, accepted, rejected };
};

/** 拒绝标签时的默认用户可见反馈；自定义校验失败优先使用 validateTag 返回的消息。 */
export const rejectionMessage = (
  rejection: TagsInputRejection,
  labels: TagsInputLabels,
  max?: number,
): string => {
  if (rejection.message) return rejection.message;
  if (rejection.reason === "max") return labels.maxReached(max ?? 0);
  if (rejection.reason === "duplicate") return labels.duplicate;
  return labels.invalid;
};
