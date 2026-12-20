"use client";

import { AgentWorkbench, type WorkbenchSelection } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_RUN_RESPONSE, toWorkbench } from "./data";

export default function AgentWorkbenchAdapter() {
  const [selected, setSelected] = useState<WorkbenchSelection>(null);
  return (
    <div className="mx-auto grid w-full max-w-[804px] gap-2">
      <AgentWorkbench
        title="发布工作台"
        data={AGENT_RUN_RESPONSE}
        adapter={toWorkbench}
        selected={selected}
        onSelectedChange={setSelected}
      />
      <output className="min-h-4 text-center text-xs text-muted-foreground">
        {selected ? `已打开详情：${selected}` : "点击卡片查看详情"}
      </output>
    </div>
  );
}
