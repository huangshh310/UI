"use client";

import { Bubble, BubbleContent, Collapsible } from "@matt-ui/ui";
import { useState } from "react";

export default function BubbleCollapsibleDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Bubble align="start" variant="paper" tail className="max-w-full">
        <BubbleContent className="flex flex-col gap-2">
          <p className="m-0">
            已完成双主题对比度巡检：全部正文表面与状态徽章均高于 4.5:1，输入边框与焦点环高于 3:1。
          </p>
          <Collapsible
            open={open}
            onOpenChange={setOpen}
            triggerClassName="px-0 py-1 text-xs font-medium text-info hover:text-foreground"
            trigger={open ? "收起详细报告" : "展开完整巡检明细"}
          >
            <ul className="m-0 flex list-disc flex-col gap-1 pt-1 pl-4 text-xs text-muted-foreground">
              <li>信号紫（#6547d4）配纯白前景：浅色 / 深色均为 6.17:1</li>
              <li>错误描述色在浅色微红底与深色碳灰底均达到 WCAG AA 标准</li>
              <li>所有浮动交互遵循 prefers-reduced-motion 降级策略</li>
            </ul>
          </Collapsible>
        </BubbleContent>
      </Bubble>
    </div>
  );
}
