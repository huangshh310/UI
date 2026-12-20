"use client";

import { Sortable } from "@matt-ui/motion";
import { INFERENCE_ROUTERS } from "./data";

export default function SortableDividedDemo() {
  return (
    <div className="w-full max-w-sm">
      <Sortable
        ariaLabel="推理路由优先级"
        variant="divided"
        density="compact"
        showIndex
        data={INFERENCE_ROUTERS}
      />
    </div>
  );
}
