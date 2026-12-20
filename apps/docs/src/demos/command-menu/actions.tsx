"use client";

import { CommandMenu } from "@matt-ui/ui";
import { useState } from "react";
import { buildActionCommandGroups } from "./data";

export default function CommandMenuActionsDemo() {
  const [log, setLog] = useState("点击按钮或使用键盘检索开发命令");

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-2.5">
      <CommandMenu triggerLabel="执行工程指令…" groups={buildActionCommandGroups(setLog)} />
      <span className="font-mono text-xs text-muted-foreground">{log}</span>
    </div>
  );
}
