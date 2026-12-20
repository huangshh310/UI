"use client";

/**
 * 示例：AgentTaskSteps 嵌入 C 端对话流中的执行卡片与深色模式展示。
 */
import { AgentTaskSteps } from "@matt-ui/ui/catalog";

export default function AgentTaskStepsEmbeddedDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3 rounded-[26px] border border-solid border-white/10 bg-neutral-950 px-6 py-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
      <p className="m-0 self-start text-xs text-neutral-400">
        正在为你核对代码库改动并运行回归测试…
      </p>
      <AgentTaskSteps theme="dark" />
    </div>
  );
}
