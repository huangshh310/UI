"use client";
/**
 * Kbd 基本用法：单个按键提示与组合键分组。
 */
import { Kbd, KbdGroup } from "@matt-ui/ui";

export default function KbdBasicDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        搜索 <Kbd>⌘K</Kbd>
      </span>
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        打开命令面板
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>⇧</Kbd>
          <Kbd>P</Kbd>
        </KbdGroup>
      </span>
    </div>
  );
}
