"use client";

import { CommandMenu } from "@matt-ui/ui";
import { INLINE_COMMAND_GROUPS } from "./inline-data";

export default function CommandMenuInlineClassicDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <CommandMenu
        assistantFallback
        groups={INLINE_COMMAND_GROUPS}
        inline
        placeholder="输入命令或关键词…"
        surface="classic"
        title="Classic 快捷命令面板"
      />
    </div>
  );
}
