"use client";

import { MemoryPanel } from "@matt-ui/ui";
import { useState } from "react";
import { CATEGORY_MEMORIES, FIXED_CATEGORIES } from "./data";

export default function MemoryPanelCategories() {
  const [items, setItems] = useState(CATEGORY_MEMORIES);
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
      data={items}
      onDataChange={setItems}
      categories={FIXED_CATEGORIES}
      maxHeight={220}
      undoFor={10000}
      addedSource="个人录入"
      action={{ label: "导出记忆", onClick: download }}
    />
  );
}
