"use client";

import { SpotlightSearch } from "@matt-ui/motion";
import { useState } from "react";
import { RECENT_SPOTLIGHT_ITEMS } from "./data";

export default function SpotlightSearchRecentDemo() {
  const [picked, setPicked] = useState("尚未选择条目");
  return (
    <div className="flex flex-col items-center gap-2.5">
      <SpotlightSearch
        triggerLabel="检索组件与区块…"
        shortcutHint="⌘/"
        placeholder="输入 Sheet、Pricing 或 Tree…"
        data={RECENT_SPOTLIGHT_ITEMS}
        recentQueries={["Sheet", "Pricing", "Tree"]}
        onSelect={(item) => setPicked(`已定位：${item.title}`)}
      />
      <span className="font-mono text-xs text-muted-foreground">{picked}</span>
    </div>
  );
}
