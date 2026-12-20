"use client";

import { CommandMenu } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_COMMAND_GROUPS } from "./data";

export default function CommandMenuWorkspaceDemo() {
  const [picked, setPicked] = useState("支持多级工作区命令与徽章标注");

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-2.5">
      <CommandMenu
        size="lg"
        triggerLabel="工作区快速动作…"
        placeholder="输入 Issue、成员或分支操作…"
        onSelect={(id) => setPicked(`已触发动作：${id}`)}
        groups={WORKSPACE_COMMAND_GROUPS}
      />
      <span className="font-mono text-xs text-muted-foreground">{picked}</span>
    </div>
  );
}
