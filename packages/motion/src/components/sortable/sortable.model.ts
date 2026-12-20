/**
 * Sortable 的默认文案、顺序同步与读屏播报。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { SortableItem, SortableLabels } from "./sortable.types.js";

export const DEFAULT_SORTABLE_LABELS: SortableLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可排序条目",
  list: "可重排列表",
  listRole: "可重排列表",
  itemRole: "可拖拽排序项",
  instructions: "按空格键拿起条目，方向键移动位置，再次按空格放下，按 Escape 取消。",
  moved: (title, position) => `已将「${title}」移动到第 ${position} 位`,
  reordered: (count) => `列表顺序已更新，共 ${count} 项`,
};

export const describeMove = (
  prev: string[],
  next: string[],
  itemMap: Map<string, SortableItem>,
  labels: SortableLabels,
): string => {
  for (let i = 0; i < next.length; i += 1) {
    const movedId = next[i];
    if (movedId !== undefined && movedId !== prev[i]) {
      return labels.moved(itemMap.get(movedId)?.title ?? movedId, i + 1);
    }
  }
  return labels.reordered(next.length);
};

/** 保留仍存在的条目顺序，并把新增条目追加到末尾 */
export const syncItemOrder = (
  innerOrder: string[],
  items: SortableItem[],
  itemMap: Map<string, SortableItem>,
) => {
  const valid = innerOrder.filter((id) => itemMap.has(id));
  const seen = new Set(valid);
  const added = items.filter((item) => !seen.has(item.id)).map((item) => item.id);
  return [...valid, ...added];
};
