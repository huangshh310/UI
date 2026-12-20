"use client";

import { CommandMenu } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_COMMAND_GROUPS } from "./data";

export default function CommandMenuBasicDemo() {
  const [last, setLast] = useState("点击上方按钮体验子页面栈");

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-2.5">
      <CommandMenu
        triggerLabel="打开命令面板…"
        onSelect={(id) => setLast(`已执行：${id}`)}
        groups={BASIC_COMMAND_GROUPS}
      />
      <span className="font-mono text-xs text-muted-foreground">{last}</span>
    </div>
  );
}
