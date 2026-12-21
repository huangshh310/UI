"use client";

/**
 * 一次智能体运行轨迹：代码搜索 → 读取文件 → 测试失败 → 修复进行中。
 * 失败步骤默认展开 diff 与测试日志，运行中步骤带旋转指示与文字徽章。
 */
import { Trace } from "@matt-ui/ui";
import { useId } from "react";
import { AGENT_RUN_NODES } from "./data";

export default function AgentRunDemo() {
  const uid = useId();
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-medium text-foreground">修复结算页金额计算错误</p>
        <span className="font-mono text-[10px] text-muted-foreground">run-4821</span>
      </div>
      <div className="rounded-2xl border border-solid border-border/80 bg-card p-2">
        <Trace
          data={AGENT_RUN_NODES}
          defaultExpanded={["test-1"]}
          aria-label={`智能体运行轨迹 ${uid}`}
        />
      </div>
    </div>
  );
}
