"use client";

import { Accordion, Button } from "@matt-ui/ui";
import { useState } from "react";

const ITEMS = [
  {
    value: "lint",
    title: "静态检查与格式校验",
    content: "执行 oxlint 与 prettier --check，阻断未声明变量、复杂度超限与格式漂移。",
  },
  {
    value: "typecheck",
    title: "工作区全量类型检查",
    content: "通过 turbo run typecheck 覆盖核心包、动效包、跨框架内核与展示站。",
  },
  {
    value: "e2e",
    title: "真实浏览器双主题验证",
    content: "运行 Playwright 端到端测试与 Axe 无障碍扫描，确保浅深色主题零违规。",
  },
];

const ALL_KEYS = ITEMS.map((item) => item.value);

export default function AccordionControlledDemo() {
  const [openItems, setOpenItems] = useState<string[]>(["lint"]);
  const allOpen = openItems.length === ALL_KEYS.length;

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted-foreground">
          已展开 {openItems.length} / {ALL_KEYS.length} 项
        </span>
        <Button size="sm" variant="outline" onClick={() => setOpenItems(allOpen ? [] : ALL_KEYS)}>
          {allOpen ? "全部收起" : "全部展开"}
        </Button>
      </div>
      <Accordion
        multiple
        variant="card"
        value={openItems}
        onValueChange={setOpenItems}
        items={ITEMS}
      />
    </div>
  );
}
