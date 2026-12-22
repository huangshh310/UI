"use client";

import type { DragEvent, KeyboardEvent, ReactNode } from "react";
import { cn } from "@matt-ui/utils";
import type {
  KanbanBadgeStyle,
  KanbanCardItem,
  KanbanColumnItem,
  KanbanLabels,
} from "./kanban.types.js";
import { kbPriorityBadgeClass, kbSafeAvatarUrl } from "./kanban.variants.js";

function KanbanCardFooterRow({ card }: { card: KanbanCardItem }) {
  const avatarSrc = kbSafeAvatarUrl(card.avatarUrl);
  const initial = card.assignee ? card.assignee.slice(0, 1) : null;
  if (!card.assignee && !card.meta) return null;
  return (
    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
      <div className="flex min-w-0 items-center gap-1.5">
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt=""
            draggable={false}
            className="size-4.5 shrink-0 rounded-full object-cover"
          />
        ) : initial ? (
          <span className="inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-foreground">
            {initial}
          </span>
        ) : null}
        {card.assignee ? <span className="truncate">{card.assignee}</span> : null}
      </div>
      {card.meta ? (
        <span className="shrink-0 font-mono text-[11px] tabular-nums">{card.meta}</span>
      ) : null}
    </div>
  );
}

function DefaultKanbanCardContent({
  card,
  badgeStyle,
  priorityLabels,
}: {
  card: KanbanCardItem;
  badgeStyle: KanbanBadgeStyle;
  priorityLabels: KanbanLabels["priority"];
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
          {card.title}
        </span>
        {card.priority ? (
          <span
            className={cn(
              "inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-[11px] font-medium",
              kbPriorityBadgeClass(card.priority, badgeStyle),
            )}
          >
            {priorityLabels[card.priority]}
          </span>
        ) : null}
      </div>
      <KanbanCardFooterRow card={card} />
    </div>
  );
}

export interface KanbanCardViewProps {
  card: KanbanCardItem;
  prevColumn?: KanbanColumnItem;
  nextColumn?: KanbanColumnItem;
  badgeStyle: KanbanBadgeStyle;
  labels: KanbanLabels;
  showPlaceholder: boolean;
  compact: boolean;
  dragging: boolean;
  dropBefore: boolean;
  renderCard?: (card: KanbanCardItem) => ReactNode;
  onMove: (cardId: string, toColumnId: string, beforeCardId?: string) => void;
  onCardClick?: (card: KanbanCardItem) => void;
  onDragStartCard: (cardId: string, event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
  onDragOverCard: (columnId: string, cardId: string, event: DragEvent<HTMLElement>) => void;
  onDropCard: (columnId: string, beforeCardId: string, event: DragEvent<HTMLElement>) => void;
}

function handleCardKey(ev: KeyboardEvent<HTMLElement>, p: KanbanCardViewProps) {
  if (ev.key === "ArrowLeft" && p.prevColumn) {
    ev.preventDefault();
    p.onMove(p.card.id, p.prevColumn.id);
  } else if (ev.key === "ArrowRight" && p.nextColumn) {
    ev.preventDefault();
    p.onMove(p.card.id, p.nextColumn.id);
  } else if ((ev.key === "Enter" || ev.key === " ") && p.onCardClick) {
    ev.preventDefault();
    p.onCardClick(p.card);
  }
}

export function KanbanCardView(p: KanbanCardViewProps) {
  const dragClass =
    p.dragging && p.showPlaceholder
      ? "border-dashed border-border bg-muted/40 opacity-50"
      : p.dragging
        ? "border-border/80 opacity-40"
        : "border-border/80 hover:border-border";

  return (
    <div className="relative">
      {p.dropBefore ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 right-0 left-0 z-20 h-0.5 rounded-full bg-foreground/60"
        />
      ) : null}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 可拖拽且支持方向键跨列移动的看板卡片 */}
      <article
        data-slot="kanban-card"
        data-dragging={p.dragging || undefined}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG 2.1.1：卡片支持键盘聚焦与方向键流转
        tabIndex={0}
        aria-label={p.labels.card(p.card.title)}
        draggable
        onClick={() => p.onCardClick?.(p.card)}
        onKeyDown={(ev) => handleCardKey(ev, p)}
        onDragStart={(ev) => p.onDragStartCard(p.card.id, ev)}
        onDragEnd={p.onDragEnd}
        onDragOver={(ev) => p.onDragOverCard(p.card.columnId, p.card.id, ev)}
        onDrop={(ev) => p.onDropCard(p.card.columnId, p.card.id, ev)}
        className={cn(
          "cursor-grab rounded-xl border bg-card text-card-foreground transition-colors active:cursor-grabbing focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          p.compact ? "p-2.5" : "p-3",
          dragClass,
        )}
      >
        {p.renderCard ? (
          p.renderCard(p.card)
        ) : (
          <DefaultKanbanCardContent
            card={p.card}
            badgeStyle={p.badgeStyle}
            priorityLabels={p.labels.priority}
          />
        )}
      </article>
    </div>
  );
}
