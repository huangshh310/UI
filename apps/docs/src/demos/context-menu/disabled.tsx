"use client";

import { Badge, ContextMenu } from "@matt-ui/ui";
import { useState } from "react";
import { ARCHIVE_LOCK_ICON, buildReadonlyArchiveItems } from "./data";

export default function ContextMenuDisabledDemo() {
  const [lastAction, setLastAction] = useState("只读归档样本：部分危险动作已锁定");

  return (
    <ContextMenu items={buildReadonlyArchiveItems(setLastAction)}>
      <div className="flex w-full max-w-md cursor-context-menu items-center justify-between gap-3 rounded-2xl border border-solid border-border bg-card px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          {ARCHIVE_LOCK_ICON}
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">2026 秋季釉料配方定稿</span>
            <span className="text-xs text-muted-foreground">{lastAction}</span>
          </div>
        </div>
        <Badge variant="outline" size="sm">
          只读
        </Badge>
      </div>
    </ContextMenu>
  );
}
