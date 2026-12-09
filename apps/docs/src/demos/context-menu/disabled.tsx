"use client";

import { Badge, ContextMenu } from "@matt-ui/ui";
import { Copy, Lock, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

export default function ContextMenuDisabledDemo() {
  const [lastAction, setLastAction] = useState("只读归档样本：部分危险动作已锁定");

  return (
    <ContextMenu
      items={[
        {
          id: "copy-id",
          label: "复制归档编号",
          icon: <Copy className="size-3.5" />,
          shortcut: "⌘C",
          onSelect: () => setLastAction("已复制归档编号 #GLZ-2026-11"),
        },
        {
          id: "rename",
          label: "重命名（只读锁定）",
          icon: <Pencil className="size-3.5" />,
          disabled: true,
        },
        {
          id: "remove",
          label: "彻底删除（需管理员权限）",
          icon: <Trash2 className="size-3.5" />,
          dividerBefore: true,
          destructive: true,
          disabled: true,
        },
      ]}
    >
      <div className="flex w-full max-w-md cursor-context-menu items-center justify-between gap-3 rounded-2xl border border-solid border-border bg-card px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <Lock className="size-4 text-muted-foreground" aria-hidden="true" />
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
