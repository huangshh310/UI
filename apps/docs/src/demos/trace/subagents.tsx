"use client";

/**
 * 并行子代理：父步骤展开后显示三个并行执行的子代理，
 * 缩进参考线标示嵌套层级，展开状态受控管理。
 */
import { Trace } from "@matt-ui/ui";
import type { TraceNode } from "@matt-ui/ui";
import { useState } from "react";

const SUBAGENT_DETAIL = (
  <div className="flex flex-col gap-0.5 font-mono text-[11px] text-muted-foreground">
    <span>已读取 src/components/trace/trace.tsx（169 行）</span>
    <span>正在比对状态徽章与层级线的 Token 使用…</span>
  </div>
);

const NODES: TraceNode[] = [
  { id: "plan", title: "拆解评审任务为三个维度", status: "success" },
  {
    id: "swarm",
    title: "并行调度 3 个评审子代理",
    status: "running",
    defaultExpanded: true,
    children: [
      {
        id: "agent-a11y",
        title: "子代理 · 无障碍审查",
        status: "running",
        detail: SUBAGENT_DETAIL,
      },
      { id: "agent-token", title: "子代理 · Token 合规审查", status: "success" },
      { id: "agent-perf", title: "子代理 · 渲染性能审查", status: "pending" },
    ],
  },
  { id: "merge", title: "汇总审查结论并分级", status: "pending" },
  { id: "report", title: "输出评审报告", status: "pending" },
];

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
          nodes={NODES}
          expanded={expanded}
          onExpandedChange={setExpanded}
          ariaLabel="并行子代理轨迹"
        />
      </div>
    </div>
  );
}
