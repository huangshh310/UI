"use client";

import { Sortable } from "@matt-ui/motion";
import { useState } from "react";
import { ROADMAP_ITEMS } from "./data";

export default function SortableRoadmapDemo() {
  const [order, setOrder] = useState(ROADMAP_ITEMS.map((t) => t.id));

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Sortable
        ariaLabel="需求排期重排列表"
        data={ROADMAP_ITEMS}
        value={order}
        onValueChange={setOrder}
      />
      <span className="font-mono text-xs text-muted-foreground">排期顺序：{order.join(" → ")}</span>
    </div>
  );
}
