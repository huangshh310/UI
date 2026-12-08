"use client";
/**
 * Kbd 嵌入真实控件：按钮操作与输入框末尾的快捷键提示。
 */
import { Button, Input, Kbd } from "@matt-ui/ui";

export default function KbdInContextDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Button variant="outline" size="sm">
        发布更改 <Kbd>⌘⏎</Kbd>
      </Button>
      <div className="relative w-64">
        <Input placeholder="搜索组件…" aria-label="搜索组件" className="pr-12" />
        <Kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">⌘K</Kbd>
      </div>
    </div>
  );
}
