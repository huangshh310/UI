/**
 * SelectionBasket 的默认文案：全部可经 labels 覆盖。
 */
import type { SelectionBasketLabels } from "./selection-basket.types.js";

export const DEFAULT_SELECTION_BASKET_LABELS: SelectionBasketLabels = {
  toolbar: "批量操作栏",
  selected: (count) => `已选 ${count} 项`,
  announce: (count) => `已选择 ${count} 项`,
  selectAll: (total) => `全选 (${total})`,
  clear: "清空",
};
