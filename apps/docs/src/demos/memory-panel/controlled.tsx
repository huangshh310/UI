"use client";

import { MemoryPanel, type MemoryPanelItem } from "@matt-ui/ui";
import { useState } from "react";

const initial: MemoryPanelItem[] = [
  { id: "summary", text: "周报以本周成果开头", category: "写作", source: "来自对话" },
  {
    id: "notes",
    text: "会议结束后整理待办事项",
    category: "协作",
    source: "手动添加",
    paused: true,
  },
];

export function MemoryPanelControlled() {
  const [items, setItems] = useState(initial);
  const [enabled, setEnabled] = useState(true);
  const usable = enabled ? items.filter((item) => !item.paused) : [];
  return (
    <div className="mx-auto grid w-full min-w-0 max-w-[400px] gap-4">
      <MemoryPanel
        title="工作助手"
        memories={items}
        onChange={setItems}
        enabled={enabled}
        onEnabledChange={setEnabled}
      />
      <div className="min-w-0 text-xs leading-5 text-muted-foreground" aria-live="polite">
        下次对话可用的记忆：{usable.length ? usable.map((item) => item.text).join("；") : "无"}
      </div>
    </div>
  );
}
