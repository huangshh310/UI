/** TagsInput 的瞬时拒绝反馈：输入、删除或无拒绝成功添加时清除。 */
import { useState } from "react";
import type { TagsInputLabels, TagsInputRejection } from "./tags-input.types.js";
import { rejectionMessage } from "./tags-input.utils.js";

export const useTagsInputFeedback = (labels: TagsInputLabels, max?: number) => {
  const [feedback, setFeedback] = useState<string>();
  const reject = (rejection: TagsInputRejection) =>
    setFeedback(rejectionMessage(rejection, labels, max));
  const clear = () => setFeedback(undefined);
  return { feedback, reject, clear };
};
