"use client";

import { MemoryPanel, type MemoryPanelItem } from "@matt-ui/ui";
import { useState } from "react";

const categories = ["工作安排", "饮食习惯", "出行计划", "语言学习", "阅读清单"];
const initial: MemoryPanelItem[] = [
  { id: "train", text: "短途出行优先选择高铁", category: "出行计划", source: "手动添加" },
  { id: "review", text: "周一上午安排项目评审", category: "工作安排", source: "来自日历" },
];

export function MemoryPanelCategories() {
  const [items, setItems] = useState(initial);
  function download() {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "memories.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
  }
  return (
    <MemoryPanel
      title="个人助手"
      memories={items}
      onChange={setItems}
      categories={categories}
      maxHeight={220}
      undoFor={10000}
      addedSource="个人录入"
      action={{ label: "导出记忆", onClick: download }}
    />
  );
}
