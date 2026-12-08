"use client";
/**
 * Kbd 与图标修饰键：方向键、功能键用 svg 或字符表达。
 */
import { Kbd, KbdGroup } from "@matt-ui/ui";
import { ArrowDown, ArrowUp, Command } from "lucide-react";

export default function KbdIconsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        历史命令
        <KbdGroup>
          <Kbd>
            <ArrowUp aria-hidden="true" />
            <span className="sr-only">上方向键</span>
          </Kbd>
          <Kbd>
            <ArrowDown aria-hidden="true" />
            <span className="sr-only">下方向键</span>
          </Kbd>
        </KbdGroup>
      </span>
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        保存
        <KbdGroup>
          <Kbd>
            <Command aria-hidden="true" />
            <span className="sr-only">Command 键</span>
          </Kbd>
          <Kbd>S</Kbd>
        </KbdGroup>
      </span>
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        退出 <Kbd>Esc</Kbd>
      </span>
    </div>
  );
}
