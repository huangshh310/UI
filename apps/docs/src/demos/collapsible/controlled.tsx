"use client";

import { Button, Card, Collapsible } from "@matt-ui/ui";
import { useState } from "react";

export default function CollapsibleControlledDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen((prev) => !prev)}>
          {open ? "外部按钮：收起面板" : "外部按钮：展开面板"}
        </Button>
        <span className="font-mono text-xs text-muted-foreground">open={String(open)}</span>
      </div>
      <Card className="overflow-hidden">
        <Collapsible
          open={open}
          onOpenChange={setOpen}
          triggerClassName="px-4 py-3"
          trigger="受控披露面板 · 窑变记录"
        >
          <p className="m-0 px-1 text-xs leading-relaxed text-muted-foreground">
            本窑次采用景德镇高白泥配 18% 天然稻草灰，在 1280°C 还原气氛下形成柔和淡青玉质感。
          </p>
        </Collapsible>
      </Card>
      <Card className="overflow-hidden">
        <Collapsible disabled triggerClassName="px-4 py-3" trigger="归档锁定的配方（已禁用）">
          不可展开内容
        </Collapsible>
      </Card>
    </div>
  );
}
