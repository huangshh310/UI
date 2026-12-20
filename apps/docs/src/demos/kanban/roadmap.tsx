"use client";

import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { Kanban, type KanbanCardItem, type KanbanData } from "@matt-ui/ui";
import { ROADMAP_COLUMNS, ROADMAP_ITEMS } from "./data";

function RoadmapCardContent({
  card,
  onUpvote,
}: {
  card: KanbanCardItem;
  onUpvote: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="space-y-1">
        <p className="m-0 text-[13px] font-semibold leading-snug text-foreground">{card.title}</p>
        {card.summary ? (
          <p className="m-0 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {card.summary}
          </p>
        ) : null}
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <span
          style={{ width: `${card.progress ?? 0}%` }}
          className="block h-full rounded-full bg-foreground"
        />
      </div>
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="font-mono tabular-nums">{card.progress ?? 0}% 已完成</span>
        <button
          type="button"
          onClick={(ev) => {
            ev.stopPropagation();
            onUpvote(card.id);
          }}
          aria-label={`为「${card.title}」投票，当前 ${card.votes ?? 0} 票`}
          className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowUp className="size-3" aria-hidden="true" />
          {card.votes ?? 0}
        </button>
      </div>
    </div>
  );
}

export default function KanbanRoadmapDemo() {
  const [board, setBoard] = useState<KanbanData>({
    columns: ROADMAP_COLUMNS,
    items: ROADMAP_ITEMS,
  });
  const upvote = (id: string) =>
    setBoard((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, votes: (item.votes ?? 0) + 1 } : item,
      ),
    }));

  return (
    <div className="w-full max-w-4xl">
      <Kanban
        data={board}
        onDataChange={setBoard}
        variant="frame"
        countAlign="end"
        renderCard={(card) => <RoadmapCardContent card={card} onUpvote={upvote} />}
      />
    </div>
  );
}
