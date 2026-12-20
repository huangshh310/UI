"use client";

import { MemoryPanel } from "@matt-ui/ui";
import { useState } from "react";
import { CONTROLLED_MEMORIES } from "./data";

export default function MemoryPanelControlled() {
  const [items, setItems] = useState(CONTROLLED_MEMORIES);
  const [enabled, setEnabled] = useState(true);
  const usable = enabled ? items.filter((item) => !item.paused) : [];
  return (
    <div className="mx-auto grid w-full min-w-0 max-w-[400px] gap-4">
      <MemoryPanel
        title="工作助手"
        data={items}
        onDataChange={setItems}
        enabled={enabled}
        onEnabledChange={setEnabled}
      />
      <div className="min-w-0 text-xs leading-5 text-muted-foreground" aria-live="polite">
        下次对话可用的记忆：{usable.length ? usable.map((item) => item.text).join("；") : "无"}
      </div>
    </div>
  );
}
