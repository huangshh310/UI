/**
 * TagsInput 的删除操作：单个、最后一个与全部清空。
 */
export const useTagRemoval = ({
  tags,
  editable,
  commit,
}: {
  tags: string[];
  editable: boolean;
  commit: (next: string[]) => void;
}) => {
  const removeTag = (tag: string) => {
    if (editable) commit(tags.filter((item) => item !== tag));
  };
  const removeTagAt = (index: number) => {
    if (editable && index >= 0 && index < tags.length) {
      commit(tags.filter((_, i) => i !== index));
    }
  };
  const removeLast = () => {
    if (editable && tags.length > 0) commit(tags.slice(0, -1));
  };
  const clear = () => {
    if (editable && tags.length > 0) commit([]);
  };
  return { removeTag, removeTagAt, removeLast, clear };
};
