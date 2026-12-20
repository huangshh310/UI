/**
 * TagsInput 的输入编排逻辑。
 * 只组合标签值、添加、输入编辑和反馈状态，不包含任何视觉样式。
 */
import type { TagsInputLabels, TagsInputStateProps } from "./tags-input.types.js";
import { useTagAddition } from "./use-tag-addition.js";
import { useTagEditing } from "./use-tag-editing.js";
import { useTagsInputFeedback } from "./use-tags-input-feedback.js";
import { useTagsInputValue } from "./use-tags-input-value.js";

export const useTagsInput = (
  {
    max,
    validateTag,
    allowDuplicates = false,
    onTagReject,
    disabled,
    readOnly,
    ...valueProps
  }: TagsInputStateProps,
  labels: TagsInputLabels,
) => {
  const { tags, commit } = useTagsInputValue(valueProps);
  const feedbackState = useTagsInputFeedback(labels, max);
  const editable = !disabled && !readOnly;
  const editing = useTagEditing({
    tags,
    editable,
    commit,
    clearFeedback: feedbackState.clear,
  });
  const addition = useTagAddition({
    max,
    validateTag,
    allowDuplicates,
    onTagReject,
    tags,
    editable,
    inputValue: editing.inputValue,
    commit,
    clearFeedback: feedbackState.clear,
    reject: feedbackState.reject,
    setInputValue: editing.setInputValue,
  });

  return {
    tags,
    ...editing,
    ...addition,
    feedback: feedbackState.feedback,
    setInputValue: editing.updateInputValue,
    editable,
  };
};
