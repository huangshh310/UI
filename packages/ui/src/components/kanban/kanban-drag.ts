"use client";

import { useRef, useState, type DragEvent } from "react";

type MoveCardFn = (cardId: string, toColumnId: string, beforeCardId?: string) => void;
type ReorderColFn = (fromColumnId: string, toColumnId: string) => void;

export interface KanbanDragState {
  draggingCardId: string | null;
  draggingColumnId: string | null;
  dragOverColumnId: string | null;
  dropBeforeCardId: string | null;
}

const EMPTY_DRAG: KanbanDragState = {
  draggingCardId: null,
  draggingColumnId: null,
  dragOverColumnId: null,
  dropBeforeCardId: null,
};

function allowMove(ev: DragEvent<HTMLElement>, stop = false) {
  ev.preventDefault();
  if (stop) ev.stopPropagation();
  ev.dataTransfer.dropEffect = "move";
}

function beginTransfer(ev: DragEvent<HTMLElement>, id: string, stop = false) {
  if (stop) ev.stopPropagation();
  ev.dataTransfer.effectAllowed = "move";
  ev.dataTransfer.setData("text/plain", id);
}

function isLeavingContainer(ev: DragEvent<HTMLElement>): boolean {
  return !(ev.relatedTarget instanceof Node && ev.currentTarget.contains(ev.relatedTarget));
}

export function useKanbanDragHandlers(onMoveCard: MoveCardFn, onReorderCol: ReorderColFn) {
  const [drag, setDrag] = useState<KanbanDragState>(EMPTY_DRAG);
  const refs = useRef<{ card: string | null; col: string | null }>({ card: null, col: null });

  const reset = () => {
    refs.current = { card: null, col: null };
    setDrag(EMPTY_DRAG);
  };

  const dropCard = (colId: string, ev: DragEvent<HTMLElement>, beforeId?: string) => {
    allowMove(ev, true);
    if (refs.current.col) {
      onReorderCol(refs.current.col, colId);
      return reset();
    }
    const cardId = refs.current.card ?? ev.dataTransfer.getData("text/plain");
    reset();
    if (cardId) onMoveCard(cardId, colId, beforeId);
  };

  return {
    ...drag,
    onDragStartCard: (id: string, ev: DragEvent<HTMLElement>) => {
      refs.current = { card: id, col: null };
      setDrag({ ...EMPTY_DRAG, draggingCardId: id });
      beginTransfer(ev, id, true);
    },
    onDragStartCol: (id: string, ev: DragEvent<HTMLElement>) => {
      refs.current = { card: null, col: id };
      setDrag({ ...EMPTY_DRAG, draggingColumnId: id });
      beginTransfer(ev, id);
    },
    onDragEnd: reset,
    onDragOverCol: (colId: string, ev: DragEvent<HTMLElement>) => {
      allowMove(ev);
      setDrag((p) => (p.dragOverColumnId === colId ? p : { ...p, dragOverColumnId: colId }));
    },
    onDragOverCard: (colId: string, cardId: string, ev: DragEvent<HTMLElement>) => {
      allowMove(ev, true);
      if (!refs.current.col)
        setDrag((p) => ({ ...p, dragOverColumnId: colId, dropBeforeCardId: cardId }));
    },
    onDropCol: (colId: string, ev: DragEvent<HTMLElement>) => dropCard(colId, ev),
    onDropCard: (colId: string, beforeId: string, ev: DragEvent<HTMLElement>) =>
      dropCard(colId, ev, beforeId),
    onDragLeaveCol: (ev: DragEvent<HTMLElement>) => {
      if (isLeavingContainer(ev))
        setDrag((p) => ({ ...p, dragOverColumnId: null, dropBeforeCardId: null }));
    },
  };
}
