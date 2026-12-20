"use client";

/**
 * 示例：AgentTaskSteps 紧凑窄卡自适应缩放模式（fit + reducedMotion），适合侧栏或移动端消息流。
 */
import { AgentTaskSteps } from "@matt-ui/ui/catalog";

export default function AgentTaskStepsCompactFitDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-solid border-border/80 bg-card p-4 shadow-xs dark:border-white/10">
        <span className="self-start font-mono text-[11px] text-muted-foreground">
          自适应窄栏（fit）
        </span>
        <div className="w-full max-w-[260px]">
          <AgentTaskSteps fit />
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-solid border-border/80 bg-card p-4 shadow-xs dark:border-white/10">
        <span className="self-start font-mono text-[11px] text-muted-foreground">
          减少动态效果终态
        </span>
        <div className="w-full max-w-[260px]">
          <AgentTaskSteps fit reducedMotion />
        </div>
      </div>
    </div>
  );
}
