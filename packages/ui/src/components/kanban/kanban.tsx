"use client";

/**
 * Kanban：可组合看板。数据由使用者提供（data 受控、defaultData 非受控，可经 adapter 从自有接口数据转换），
 * 组件负责渲染列与卡片、拖放与键盘流转、整列重排、列底快速新建入口，以及加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { useKanbanDragHandlers, type KanbanDragState } from "./kanban-drag.js";
import { KanbanLane, type KanbanLaneProps } from "./kanban-lane.js";
import { kbGroupByColumn, kbMoveCard, kbReorderColumns } from "./kanban-logic.js";
import type { KanbanBaseProps, KanbanData, KanbanLabels, KanbanProps } from "./kanban.types.js";
import { DEFAULT_KANBAN_LABELS } from "./kanban.variants.js";

const EMPTY_BOARD: KanbanData = { columns: [], items: [] };

/** 看板交互：拖放状态与各列共用的回调 */
type KanbanActions = KanbanDragState &
  Pick<
    KanbanLaneProps,
    | "onMove"
    | "onAddCard"
    | "onDragStartCard"
    | "onDragStartCol"
    | "onDragEnd"
    | "onDragOverCol"
    | "onDragOverCard"
    | "onDropCol"
    | "onDropCard"
    | "onDragLeaveCol"
  >;

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: KanbanProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    defaultData: _defaultData,
    onDataChange: _onDataChange,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onMoveItem: _onMoveItem,
    onCardClick: _onCardClick,
    onAddItem: _onAddItem,
    variant: _variant,
    badgeStyle: _badgeStyle,
    showPlaceholder: _showPlaceholder,
    draggableColumns: _draggableColumns,
    countAlign: _countAlign,
    renderCard: _renderCard,
    size: _size,
    labels: _labels,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

/** 看板数据的受控 / 非受控合并：传入 data 即受控，变更只经 onDataChange 回传 */
function useBoard<TSource>(props: KanbanProps<TSource>) {
  const adapted = useAdaptedData(props);
  const [inner, setInner] = useState<KanbanData>(props.defaultData ?? EMPTY_BOARD);
  const controlled = props.data !== undefined;
  const board = controlled ? (adapted ?? EMPTY_BOARD) : inner;
  const commit = (next: KanbanData) => {
    if (!controlled) setInner(next);
    props.onDataChange?.(next);
  };
  return { board, commit };
}

function useKanbanActions(
  props: KanbanBaseProps,
  board: KanbanData,
  commit: (next: KanbanData) => void,
): KanbanActions {
  const handleMove = (cardId: string, toColId: string, beforeId?: string) => {
    const res = kbMoveCard(board.items, cardId, toColId, beforeId);
    if (!res) return;
    commit({ ...board, items: res.nextItems });
    props.onMoveItem?.(res.payload);
  };
  const handleReorderCol = (fromId: string, toId: string) => {
    const next = kbReorderColumns(board.columns, fromId, toId);
    if (next) commit({ ...board, columns: next });
  };
  const { onAddItem } = props;
  const handleAddCard = onAddItem
    ? (columnId: string, title: string) => {
        const created = onAddItem({ columnId, title });
        if (created) commit({ ...board, items: [...board.items, created] });
      }
    : undefined;
  return {
    onMove: handleMove,
    onAddCard: handleAddCard,
    ...useKanbanDragHandlers(handleMove, handleReorderCol),
  };
}

function gridColsClass(count: number) {
  if (count === 2) return "md:grid-cols-2";
  if (count === 4) return "md:grid-cols-2 lg:grid-cols-4";
  return "md:grid-cols-3";
}

interface KanbanLanesProps {
  props: KanbanBaseProps;
  board: KanbanData;
  labels: KanbanLabels;
  actions: KanbanActions;
}

function KanbanLanes({ props, board, labels, actions }: KanbanLanesProps) {
  const grouped = useMemo(() => kbGroupByColumn(board.columns, board.items), [board]);
  const cols = board.columns;
  const shared = {
    variant: props.variant ?? "default",
    badgeStyle: props.badgeStyle ?? "soft",
    showPlaceholder: props.showPlaceholder ?? true,
    draggableColumns: props.draggableColumns ?? true,
    countAlign: props.countAlign ?? "inline",
    size: props.size ?? "default",
    labels,
    renderCard: props.renderCard,
    onCardClick: props.onCardClick,
    onMove: actions.onMove,
    onAddCard: actions.onAddCard,
    draggingCardId: actions.draggingCardId,
    dropBeforeCardId: actions.dropBeforeCardId,
    onDragStartCard: actions.onDragStartCard,
    onDragStartCol: actions.onDragStartCol,
    onDragEnd: actions.onDragEnd,
    onDragOverCol: actions.onDragOverCol,
    onDragOverCard: actions.onDragOverCard,
    onDropCol: actions.onDropCol,
    onDropCard: actions.onDropCard,
    onDragLeaveCol: actions.onDragLeaveCol,
  } as const;
  return cols.map((column, index) => (
    <KanbanLane
      key={column.id}
      column={column}
      cards={grouped[column.id] ?? []}
      prevColumn={cols[index - 1]}
      nextColumn={cols[index + 1]}
      dragOver={actions.dragOverColumnId === column.id}
      draggingColumn={actions.draggingColumnId === column.id}
      {...shared}
    />
  ));
}

export function Kanban<TSource = KanbanData>(props: KanbanProps<TSource>) {
  const { board, commit } = useBoard(props);
  const actions = useKanbanActions(props, board, commit);
  const labels = useMemo(() => ({ ...DEFAULT_KANBAN_LABELS, ...props.labels }), [props.labels]);
  const status = resolveDataStatus(props.status, board.columns.length === 0);
  const variant = props.variant ?? "default";

  return (
    <article
      data-slot="kanban"
      data-variant={variant}
      data-status={status}
      aria-label={props["aria-label"] ?? labels.board}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "grid w-full grid-cols-1 gap-3.5",
        status === "success" && gridColsClass(board.columns.length),
        variant === "frame" ? "items-stretch" : "items-start",
        props.className,
      )}
      {...nativeSectionProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <KanbanLanes props={props} board={board} labels={labels} actions={actions} />
      </DataState>
    </article>
  );
}
