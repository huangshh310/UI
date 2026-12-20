"use client";

import { Sortable } from "@matt-ui/motion";
import { useState } from "react";
import { BACKLOG_RESPONSE, toSortableItems } from "./data";

export default function SortableAdapterDemo() {
  const [order, setOrder] = useState(BACKLOG_RESPONSE.tickets.map((ticket) => ticket.ticket_id));

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Sortable
        ariaLabel={`${BACKLOG_RESPONSE.sprint} backlog`}
        variant="divided"
        showIndex
        data={BACKLOG_RESPONSE}
        adapter={toSortableItems}
        value={order}
        onValueChange={setOrder}
        labels={{
          listRole: "reorderable list",
          itemRole: "draggable item",
          instructions:
            "Press Space to pick up an item, use arrow keys to move it, Space to drop, Escape to cancel.",
          moved: (title, position) => `Moved “${title}” to position ${position}`,
          reordered: (count) => `Order updated, ${count} items`,
        }}
      />
      <span className="font-mono text-xs text-muted-foreground">{order.join(" → ")}</span>
    </div>
  );
}
