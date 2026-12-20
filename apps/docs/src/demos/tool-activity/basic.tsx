"use client";

import { ToolActivity, type ToolActivitySelection } from "@matt-ui/motion";
import { useState } from "react";
import { RESEARCH_ACTIVITY } from "./data";

export default function ToolActivityBasic() {
  const [selected, setSelected] = useState<ToolActivitySelection | null>(null);
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto flex w-full max-w-[31.25rem] flex-col gap-2">
      <ToolActivity
        data={RESEARCH_ACTIVITY}
        title="研究代理工具活跃度"
        unit="次调用"
        selected={selected}
        onSelectedChange={(next) => {
          setSelected(next);
          setMessage(next ? `已选中 ${next.toolId} 第 ${next.dayIndex + 1} 天` : "");
        }}
        onAction={() => setMessage("打开近 14 日工具调用统计明细")}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
