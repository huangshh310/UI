"use client";

import { Kanban, type KanbanCardItem } from "@matt-ui/ui";
import { PROGRESS_COLUMNS, PROGRESS_TASKS } from "./data";

function ProgressCard(card: KanbanCardItem) {
  const pct = card.progress ?? 0;
  const initial = card.assignee?.slice(0, 1) ?? "";
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[13px] font-medium leading-snug text-foreground">{card.title}</span>
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <span style={{ width: `${pct}%` }} className="block h-full rounded-full bg-foreground" />
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex size-4.5 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-foreground">
            {initial}
          </span>
          <span>{card.assignee}</span>
        </span>
        <span className="font-mono text-[11px] tabular-nums">{pct}%</span>
      </div>
    </div>
  );
}

export default function KanbanStackedProgressDemo() {
  return (
    <div className="w-full max-w-4xl">
      <Kanban
        defaultData={{ columns: PROGRESS_COLUMNS, items: PROGRESS_TASKS }}
        variant="frame"
        countAlign="end"
        renderCard={ProgressCard}
      />
    </div>
  );
}
