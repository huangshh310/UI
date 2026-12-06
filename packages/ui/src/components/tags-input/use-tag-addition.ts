/** TagsInput 的添加与提交逻辑：校验、拒绝反馈、数量上限与输入清空。 */
import type { TagsInputRejection, TagsInputStateProps } from "./tags-input.types.js";
import { calculateAddedTags } from "./tags-input.utils.js";

type AdditionProps = Omit<
  Pick<TagsInputStateProps, "max" | "validateTag" | "allowDuplicates" | "onTagReject">,
  "allowDuplicates"
> & {
  allowDuplicates: boolean;
  tags: string[];
  editable: boolean;
  inputValue: string;
  commit: (next: string[]) => void;
  clearFeedback: () => void;
  reject: (rejection: TagsInputRejection) => void;
  setInputValue: (next: string) => void;
};

export const useTagAddition = (props: AdditionProps) => {
  const addTexts = (texts: string[]) => {
    if (!props.editable) return false;
    const result = calculateAddedTags(props.tags, texts, props);
    if (result.rejected.length > 0) {
      props.onTagReject?.(result.rejected);
      props.reject(result.rejected[0]!);
    } else {
      props.clearFeedback();
    }
    if (result.accepted.length > 0) props.commit(result.next);
    return result.accepted.length > 0;
  };

  const addFromInput = (text = props.inputValue) => {
    const added = addTexts([text]);
    if (added) props.setInputValue("");
    return added;
  };

  return { addTexts, addFromInput };
};
