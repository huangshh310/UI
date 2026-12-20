"use client";

import { Kanban, type KanbanData } from "@matt-ui/ui";
import { useState } from "react";
import { TICKET_BOARD_RESPONSE, toKanbanData, type TicketBoardResponse } from "./data";

/** 把看板变更写回工单结构：按新顺序排列工单并更新所在阶段 */
const applyBoard = (res: TicketBoardResponse, board: KanbanData): TicketBoardResponse => ({
  ...res,
  tickets: board.items.flatMap((item) => {
    const ticket = res.tickets.find((row) => String(row.number) === item.id);
    return ticket ? [{ ...ticket, stage: item.columnId }] : [];
  }),
});

export default function KanbanAdapterDemo() {
  const [response, setResponse] = useState(TICKET_BOARD_RESPONSE);

  return (
    <div className="w-full max-w-4xl">
      <Kanban
        aria-label="Bug triage"
        data={response}
        adapter={toKanbanData}
        onDataChange={(board) => setResponse((prev) => applyBoard(prev, board))}
        badgeStyle="outline"
        draggableColumns={false}
        labels={{
          card: (title) => `${title} (use arrow keys or drag to move)`,
          emptyColumn: "No tickets",
          priority: { low: "P3", medium: "P2", high: "P1", urgent: "P0" },
        }}
      />
    </div>
  );
}
