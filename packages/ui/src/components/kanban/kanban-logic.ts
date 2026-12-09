import type { KanbanCardItem, KanbanColumnItem, KanbanMovePayload } from "./kanban.types.js";

/** 将卡片按列 ID 分组，保持列内原有顺序 */
export function kbGroupByColumn(
  columns: KanbanColumnItem[],
  items: KanbanCardItem[],
): Record<string, KanbanCardItem[]> {
  const map: Record<string, KanbanCardItem[]> = Object.create(null);
  for (const col of columns) {
    map[col.id] = [];
  }
  for (const item of items) {
    if (Object.hasOwn(map, item.columnId)) {
      map[item.columnId]!.push(item);
    }
  }
  return map;
}

/** 将指定卡片移动至目标列的精确位置（支持同列重排与跨列任意方向插入） */
export function kbMoveCard(
  items: KanbanCardItem[],
  cardId: string,
  toColumnId: string,
  beforeCardId?: string,
): { nextItems: KanbanCardItem[]; payload: KanbanMovePayload } | null {
  const index = items.findIndex((item) => item.id === cardId);
  if (index < 0) return null;
  if (beforeCardId && beforeCardId === cardId) return null;

  const current = items[index]!;
  const updated: KanbanCardItem = { ...current, columnId: toColumnId };
  const remaining = items.filter((item) => item.id !== cardId);

  let insertPos = remaining.length;
  if (beforeCardId) {
    const targetIdx = remaining.findIndex(
      (item) => item.id === beforeCardId && item.columnId === toColumnId,
    );
    if (targetIdx >= 0) insertPos = targetIdx;
  }

  const nextItems = [...remaining.slice(0, insertPos), updated, ...remaining.slice(insertPos)];
  const sameOrder =
    current.columnId === toColumnId && nextItems.every((item, i) => item.id === items[i]?.id);
  if (sameOrder) return null;

  const colItems = nextItems.filter((item) => item.columnId === toColumnId);
  const toIndex = colItems.findIndex((item) => item.id === cardId);
  return {
    nextItems,
    payload: { cardId, fromColumnId: current.columnId, toColumnId, toIndex },
  };
}

/** 拖拽列头重排整列顺序 */
export function kbReorderColumns(
  columns: KanbanColumnItem[],
  fromId: string,
  toId: string,
): KanbanColumnItem[] | null {
  if (fromId === toId) return null;
  const fromIdx = columns.findIndex((c) => c.id === fromId);
  const toIdx = columns.findIndex((c) => c.id === toId);
  if (fromIdx < 0 || toIdx < 0) return null;
  const next = [...columns];
  const [moved] = next.splice(fromIdx, 1);
  if (!moved) return null;
  next.splice(toIdx, 0, moved);
  return next;
}
