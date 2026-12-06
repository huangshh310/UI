/** TagsInput 的输入值与删除编辑状态。 */
import { useState } from "react";
import { useTagRemoval } from "./use-tag-removal.js";

export const useTagEditing = ({
  tags,
  editable,
  commit,
  clearFeedback,
}: {
  tags: string[];
  editable: boolean;
  commit: (next: string[]) => void;
  clearFeedback: () => void;
}) => {
  const [inputValue, setInputValue] = useState("");
  const updateInputValue = (next: string) => {
    clearFeedback();
    setInputValue(next);
  };
  const commitRemoval = (next: string[]) => {
    clearFeedback();
    commit(next);
  };
  const removal = useTagRemoval({ tags, editable, commit: commitRemoval });
  return { inputValue, setInputValue, updateInputValue, ...removal };
};
