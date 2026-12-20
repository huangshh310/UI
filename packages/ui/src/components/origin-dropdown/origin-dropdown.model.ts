/**
 * OriginDropdown 的默认文案与条目筛选。
 */
import type { OriginDropdownEntry, OriginDropdownLabels } from "./origin-dropdown.types.js";

export const DEFAULT_ORIGIN_DROPDOWN_LABELS: OriginDropdownLabels = {
  trigger: "操作菜单",
  empty: "暂无可用操作",
};

/** 去掉没有 onSelect 出口的动作项，以及因此变空的分组 */
export const pruneEntries = (entries: OriginDropdownEntry[]): OriginDropdownEntry[] =>
  entries.flatMap((entry): OriginDropdownEntry[] => {
    if (entry.kind === "action") return entry.onSelect ? [entry] : [];
    if (entry.kind !== "group") return [entry];
    const items = entry.items.filter((child) => child.kind === "checkbox" || child.onSelect);
    return items.length > 0 ? [{ ...entry, items }] : [];
  });

/** 是否存在可交互的条目（分隔线不算） */
export const hasSelectableEntry = (entries: OriginDropdownEntry[]) =>
  entries.some((entry) => entry.kind !== "separator");
