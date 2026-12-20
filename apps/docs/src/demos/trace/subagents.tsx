"use client";

/**
 * 并行子代理：父步骤展开后显示三个并行执行的子代理，
 * 缩进参考线标示嵌套层级，展开状态受控管理。
 */
import { Trace } from "@matt-ui/ui";
import { useState } from "react";
import { SUBAGENT_NODES } from "./data";

export default function SubagentsDemo() {
  const [expanded, setExpanded] = useState<string[]>(["swarm"]);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-medium text-foreground">组件评审 · 并行子代理</p>
        <span className="font-mono text-[10px] text-muted-foreground">
          已展开 {expanded.length} 项
        </span>
      </div>
      <div className="rounded-2xl border border-solid border-border/80 bg-card p-2">
        <Trace
          data={SUBAGENT_NODES}
          expanded={expanded}
          onExpandedChange={setExpanded}
          aria-label="并行子代理轨迹"
        />
      </div>
    </div>
  );
}
