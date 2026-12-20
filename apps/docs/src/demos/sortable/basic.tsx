"use client";

import { Sortable } from "@matt-ui/motion";
import { useState } from "react";
import { RELEASE_CHECKS } from "./data";

export default function SortableBasicDemo() {
  const [order, setOrder] = useState(RELEASE_CHECKS.map((t) => t.id));

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Sortable
        ariaLabel="发布检查顺序"
        data={RELEASE_CHECKS}
        value={order}
        onValueChange={setOrder}
      />
      <span className="font-mono text-xs text-muted-foreground">当前顺序：{order.join(" → ")}</span>
    </div>
  );
}
