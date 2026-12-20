"use client";

import { Sortable } from "@matt-ui/motion";
import { useState } from "react";
import { MEDIA_ASSETS } from "./data";

export default function SortableGridDemo() {
  const [order, setOrder] = useState(MEDIA_ASSETS.map((asset) => asset.id));

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <Sortable
        ariaLabel="媒体资产排序网格"
        layout="grid"
        density="compact"
        data={MEDIA_ASSETS}
        value={order}
        onValueChange={setOrder}
      />
      <span className="font-mono text-xs text-muted-foreground">
        网格模式：方向键上下跨行换位，拖拽按二维落点插入 · {order.join(" → ")}
      </span>
    </div>
  );
}
