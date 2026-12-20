"use client";

import { Card, CardContent, CardMedia, ContextMenu } from "@matt-ui/ui";
import { useState } from "react";
import { buildArtworkItems } from "./data";

export default function ContextMenuArtworkCardDemo() {
  const [notice, setNotice] = useState("在摄影样本卡片上右键呼出动作菜单");

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-2.5">
      <ContextMenu items={buildArtworkItems(setNotice)}>
        <Card variant="interactive" size="sm" className="w-full cursor-context-menu">
          <CardMedia aspect="video">
            <img src="/demos/ai-image-reveal/coast.jpg" alt="海岸灰雾摄影样本" />
          </CardMedia>
          <CardContent className="flex items-center justify-between py-2.5">
            <span className="text-xs font-medium text-foreground">coast-archive.jpg</span>
            <span className="font-mono text-[11px] text-muted-foreground">右键操作</span>
          </CardContent>
        </Card>
      </ContextMenu>
      <p className="m-0 text-xs text-muted-foreground">{notice}</p>
    </div>
  );
}
