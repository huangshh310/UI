"use client";

import { useId, useRef, useState } from "react";
import { cn } from "@matt-ui/utils";
import { useKanbanDragHandlers } from "./kanban-drag.js";
import { KanbanLane } from "./kanban-lane.js";
import { kbGroupByColumn, kbMoveCard, kbReorderColumns } from "./kanban-logic.js";
import type { KanbanCardItem, KanbanColumnItem, KanbanProps } from "./kanban.types.js";

function splitKanbanProps(props: KanbanProps) {
  const {
    columns: _c,
    onColumnsChange: _oc,
    items: _i,
    defaultItems: _di,
    onItemsChange: _oi,
    onMoveItem: _om,
    onCardClick: _ocl,
    variant = "default",
    badgeStyle = "soft",
    showPlaceholder = true,
    draggableColumns = true,
    countAlign = "inline",
    allowQuickAdd = false,
    onAddItem: _oa,
    renderCard: _rc,
    size = "default",
    className,
    "aria-label": ariaLabel,
    ...rest
  } = props;
  return {
    variant,
    badgeStyle,
    showPlaceholder,
    draggableColumns,
    countAlign,
    allowQuickAdd,
    size,
    className,
    ariaLabel,
    rest,
  };
}

function useKanbanState(props: KanbanProps) {
  const [internalItems, setInternalItems] = useState<KanbanCardItem[]>(props.defaultItems ?? []);
  const [internalCols, setInternalCols] = useState<KanbanColumnItem[]>(props.columns);
  const addSeqRef = useRef(0);

  const items = props.items ?? internalItems;
  const cols = props.onColumnsChange ? props.columns : internalCols;

  const commitItems = (next: KanbanCardItem[]) => {
    if (props.items === undefined) setInternalItems(next);
    props.onItemsChange?.(next);
  };
  const handleMove = (cardId: string, toColId: string, beforeId?: string) => {
    const res = kbMoveCard(items, cardId, toColId, beforeId);
    if (!res) return;
    commitItems(res.nextItems);
    props.onMoveItem?.(res.payload);
  };
  const handleReorderCol = (fromId: string, toId: string) => {
    const next = kbReorderColumns(cols, fromId, toId);
    if (!next) return;
    if (props.onColumnsChange) props.onColumnsChange(next);
    else setInternalCols(next);
  };
  const handleAddCard = (columnId: string, title: string) => {
    addSeqRef.current += 1;
    const created: KanbanCardItem = {
      id: `kb-${columnId}-${addSeqRef.current}`,
      columnId,
      title,
      priority: "medium",
    };
    commitItems([...items, created]);
    props.onAddItem?.(created);
  };
  return {
    items,
    cols,
    handleMove,
    handleAddCard,
    ...useKanbanDragHandlers(handleMove, handleReorderCol),
  };
}

function buildLaneSharedProps(
  props: KanbanProps,
  cfg: ReturnType<typeof splitKanbanProps>,
  state: ReturnType<typeof useKanbanState>,
) {
  return {
    variant: cfg.variant,
    badgeStyle: cfg.badgeStyle,
    showPlaceholder: cfg.showPlaceholder,
    draggableColumns: cfg.draggableColumns,
    countAlign: cfg.countAlign,
    size: cfg.size,
    draggingCardId: state.draggingCardId,
    dropBeforeCardId: state.dropBeforeCardId,
    allowQuickAdd: cfg.allowQuickAdd,
    renderCard: props.renderCard,
    onMove: state.handleMove,
    onCardClick: props.onCardClick,
    onAddCard: state.handleAddCard,
    onDragStartCard: state.onDragStartCard,
    onDragStartCol: state.onDragStartCol,
    onDragEnd: state.onDragEnd,
    onDragOverCol: state.onDragOverCol,
    onDragOverCard: state.onDragOverCard,
    onDropCol: state.onDropCol,
    onDropCard: state.onDropCard,
    onDragLeaveCol: state.onDragLeaveCol,
  };
}

export function Kanban(props: KanbanProps) {
  const cfg = splitKanbanProps(props);
  const landmarkId = useId();
  const state = useKanbanState(props);
  const grouped = kbGroupByColumn(state.cols, state.items);
  const shared = buildLaneSharedProps(props, cfg, state);
  const gridColsClass =
    state.cols.length === 2
      ? "md:grid-cols-2"
      : state.cols.length === 4
        ? "md:grid-cols-2 lg:grid-cols-4"
        : "md:grid-cols-3";

  return (
    <section
      data-slot="kanban"
      data-variant={cfg.variant}
      aria-label={cfg.ariaLabel ?? `看板 ${landmarkId}`}
      className={cn(
        "grid w-full grid-cols-1 gap-3.5",
        gridColsClass,
        cfg.variant === "frame" ? "items-stretch" : "items-start",
        cfg.className,
      )}
      {...cfg.rest}
    >
      {state.cols.map((column, index) => (
        <KanbanLane
          key={column.id}
          column={column}
          cards={grouped[column.id] ?? []}
          prevColumn={state.cols[index - 1]}
          nextColumn={state.cols[index + 1]}
          dragOver={state.dragOverColumnId === column.id}
          draggingColumn={state.draggingColumnId === column.id}
          {...shared}
        />
      ))}
    </section>
  );
}
