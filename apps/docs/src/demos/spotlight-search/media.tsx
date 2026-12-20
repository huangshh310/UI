"use client";

import { SpotlightSearch } from "@matt-ui/motion";
import { useState } from "react";
import { MEDIA_SPOTLIGHT_ITEMS } from "./data";

export default function SpotlightSearchMediaDemo() {
  const [opened, setOpened] = useState("支持 ↑↓ 方向键切换与回车快速打开");

  return (
    <div className="flex flex-col items-center gap-2.5">
      <SpotlightSearch
        size="lg"
        triggerLabel="检索工作区资源…"
        shortcutHint="⌘P"
        placeholder="按文件名、类型或说明检索…"
        data={MEDIA_SPOTLIGHT_ITEMS}
        recentQueries={["light.css", "ADR"]}
        onSelect={(item) => setOpened(`已打开：${item.title}`)}
      />
      <span className="font-mono text-xs text-muted-foreground">{opened}</span>
    </div>
  );
}
