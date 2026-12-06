/** TagsInput 标签数组的受控/非受控值状态。 */
import { useState } from "react";

export const useTagsInputValue = ({
  value,
  defaultValue,
  onValueChange,
}: {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}) => {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue ?? []);
  const tags = controlled ? value : internal;
  const commit = (next: string[]) => {
    if (!controlled) setInternal(next);
    onValueChange?.(next);
  };
  return { tags, commit };
};
