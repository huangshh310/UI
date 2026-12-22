"use client";

import { GripVertical, Plus } from "lucide-react";
import { useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { cn } from "@matt-ui/utils";
import { KanbanCardView } from "./kanban-card.js";
import type {
  KanbanBadgeStyle,
  KanbanCardItem,
  KanbanColumnItem,
  KanbanLabels,
  KanbanVariant,
} from "./kanban.types.js";
import { kanbanColumnVariants, kanbanDotToneMap } from "./kanban.variants.js";

function QuickAddTrigger({
  title,
  labels,
  onOpen,
}: {
  title: string;
  labels: KanbanLabels;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={labels.addCardIn(title)}
      onClick={onOpen}
      className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Plus className="size-3.5" aria-hidden="true" />
      <span>{labels.addCard}</span>
    </button>
  );
}

interface QuickAddProps {
  column: KanbanColumnItem;
  labels: KanbanLabels;
  onAdd: (columnId: string, title: string) => void;
}

function KanbanQuickAddForm({ column, labels, onAdd }: QuickAddProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd(column.id, trimmed);
    setTitle("");
    setOpen(false);
  };
  if (!open) {
    return <QuickAddTrigger title={column.title} labels={labels} onOpen={() => setOpen(true)} />;
  }
  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-2 rounded-xl border border-border bg-card p-2.5"
    >
      <input
        type="text"
        value={title}
        onChange={(ev) => setTitle(ev.target.value)}
        onKeyDown={(ev) => ev.key === "Escape" && setOpen(false)}
        placeholder={labels.newCardPlaceholder}
        aria-label={labels.newCardTitle(column.title)}
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- 展开新建输入时自动聚焦
        autoFocus
        className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
        >
          {labels.cancel}
        </button>
        <button
          type="submit"
          className="rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background hover:bg-foreground/90"
        >
          {labels.submitAdd}
        </button>
      </div>
    </form>
  );
}

function ColumnLeadingGlyph({ column }: { column: KanbanColumnItem }) {
  if (column.icon) {
    return (
      <span className="inline-flex shrink-0 text-muted-foreground" aria-hidden="true">
        {column.icon}
      </span>
    );
  }
  if (column.showDot) {
    return (
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-full", kanbanDotToneMap[column.tone ?? "neutral"])}
      />
    );
  }
  return null;
}

function ColumnCountBadge({ column, count }: { column: KanbanColumnItem; count: number }) {
  const overLimit = column.wipLimit !== undefined && count > column.wipLimit;
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border px-1.5 font-mono text-[11px] font-medium tabular-nums",
        overLimit
          ? "border-warning/50 bg-warning/14 text-warning"
          : "border-border/80 bg-background text-muted-foreground",
      )}
    >
      {column.wipLimit !== undefined ? `${count}/${column.wipLimit}` : count}
    </span>
  );
}

interface LaneHeaderProps {
  column: KanbanColumnItem;
  count: number;
  countAlign: "inline" | "end";
  draggableColumns: boolean;
  reorderLabel: string;
  onDragStartCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
}

function KanbanColumnHeader(p: LaneHeaderProps) {
  return (
    <header className="flex flex-col gap-0.5 px-0.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <ColumnLeadingGlyph column={p.column} />
          <p className="truncate text-sm font-semibold text-foreground">{p.column.title}</p>
          {p.countAlign === "inline" ? (
            <ColumnCountBadge column={p.column} count={p.count} />
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {p.countAlign === "end" ? <ColumnCountBadge column={p.column} count={p.count} /> : null}
          {p.draggableColumns ? (
            <button
              type="button"
              draggable
              aria-label={p.reorderLabel}
              onDragStart={(ev) => p.onDragStartCol(p.column.id, ev)}
              onDragEnd={p.onDragEnd}
              className="inline-flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring group-hover/col:opacity-100 active:cursor-grabbing"
            >
              <GripVertical className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
      {p.column.description ? (
        <p className="text-xs text-muted-foreground">{p.column.description}</p>
      ) : null}
    </header>
  );
}

export interface KanbanLaneProps {
  column: KanbanColumnItem;
  cards: KanbanCardItem[];
  prevColumn?: KanbanColumnItem;
  nextColumn?: KanbanColumnItem;
  variant: KanbanVariant;
  badgeStyle: KanbanBadgeStyle;
  showPlaceholder: boolean;
  draggableColumns: boolean;
  countAlign: "inline" | "end";
  size: "default" | "compact";
  dragOver: boolean;
  draggingColumn: boolean;
  draggingCardId: string | null;
  dropBeforeCardId: string | null;
  labels: KanbanLabels;
  renderCard?: (card: KanbanCardItem) => ReactNode;
  onMove: (cardId: string, toColumnId: string, beforeCardId?: string) => void;
  onCardClick?: (card: KanbanCardItem) => void;
  onAddCard?: (columnId: string, title: string) => void;
  onDragStartCard: (cardId: string, ev: DragEvent<HTMLElement>) => void;
  onDragStartCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
  onDragOverCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDragOverCard: (colId: string, cardId: string, ev: DragEvent<HTMLElement>) => void;
  onDropCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDropCard: (colId: string, beforeId: string, ev: DragEvent<HTMLElement>) => void;
  onDragLeaveCol: (ev: DragEvent<HTMLElement>) => void;
}

function KanbanLaneBody(p: KanbanLaneProps) {
  return (
    <div data-slot="kanban-column-body" className="flex flex-1 flex-col gap-2.5">
      {p.cards.length === 0 ? (
        <p
          data-slot="kanban-column-empty"
          className="m-0 rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground"
        >
          {p.labels.emptyColumn}
        </p>
      ) : null}
      {p.cards.map((card) => (
        <KanbanCardView
          key={card.id}
          card={card}
          prevColumn={p.prevColumn}
          nextColumn={p.nextColumn}
          badgeStyle={p.badgeStyle}
          labels={p.labels}
          showPlaceholder={p.showPlaceholder}
          compact={p.size === "compact"}
          dragging={p.draggingCardId === card.id}
          dropBefore={p.dropBeforeCardId === card.id}
          renderCard={p.renderCard}
          onMove={p.onMove}
          onCardClick={p.onCardClick}
          onDragStartCard={p.onDragStartCard}
          onDragEnd={p.onDragEnd}
          onDragOverCard={p.onDragOverCard}
          onDropCard={p.onDropCard}
        />
      ))}
    </div>
  );
}

export function KanbanLane(p: KanbanLaneProps) {
  return (
    <div
      data-slot="kanban-column"
      data-column-id={p.column.id}
      onDragOver={(ev) => p.onDragOverCol(p.column.id, ev)}
      onDrop={(ev) => p.onDropCol(p.column.id, ev)}
      onDragLeave={p.onDragLeaveCol}
      className={cn(
        kanbanColumnVariants({ variant: p.variant, size: p.size, dragOver: p.dragOver }),
        p.draggingColumn && "opacity-55",
      )}
    >
      <KanbanColumnHeader
        column={p.column}
        count={p.cards.length}
        countAlign={p.countAlign}
        draggableColumns={p.draggableColumns}
        reorderLabel={p.labels.reorderColumn(p.column.title)}
        onDragStartCol={p.onDragStartCol}
        onDragEnd={p.onDragEnd}
      />
      <KanbanLaneBody {...p} />
      {p.onAddCard ? (
        <KanbanQuickAddForm column={p.column} labels={p.labels} onAdd={p.onAddCard} />
      ) : null}
    </div>
  );
}
