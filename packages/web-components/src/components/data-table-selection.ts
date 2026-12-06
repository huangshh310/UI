/** matt-data-table 的行选择集合运算。 */

export const parseSelected = (value: string | null): string[] =>
  value?.split(",").filter(Boolean) ?? [];

export const toggleRowSelection = (selected: string[], id: string, checked: boolean): string[] => {
  if (checked) return selected.includes(id) ? selected : [...selected, id];
  return selected.filter((item) => item !== id);
};

export const togglePageSelection = (
  selected: string[],
  pageIds: string[],
  checked: boolean,
): string[] => {
  if (checked) return [...new Set([...selected, ...pageIds])];
  return selected.filter((id) => !pageIds.includes(id));
};

export const selectionState = (selected: string[], pageIds: string[]) => {
  const count = pageIds.filter((id) => selected.includes(id)).length;
  return {
    all: pageIds.length > 0 && count === pageIds.length,
    some: count > 0,
  };
};
