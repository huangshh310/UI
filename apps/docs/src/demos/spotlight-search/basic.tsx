"use client";

import { SpotlightSearch } from "@matt-ui/motion";
import { useState } from "react";
import { BASIC_SPOTLIGHT_ITEMS } from "./data";

export default function SpotlightSearchBasicDemo() {
  const [selected, setSelected] = useState("未选择");

  return (
    <div className="flex flex-col items-center gap-2.5">
      <SpotlightSearch
        triggerLabel="打开聚焦搜索"
        data={BASIC_SPOTLIGHT_ITEMS}
        recentQueries={["DataTable", "浮层"]}
        onSelect={(item) => setSelected(item.title)}
      />
      <span className="font-mono text-xs text-muted-foreground">最近选中：{selected}</span>
    </div>
  );
}
