"use client";

import { Claude, DeepSeek, OpenAI } from "@lobehub/icons";
import { ParallelAttempts, type ParallelAttempt } from "@matt-ui/ui";

const CLASSIC_ATTEMPTS: ParallelAttempt[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    approach: "重构状态机",
    icon: <Claude.Color size={16} />,
    status: "done",
    progress: 1,
    score: 86,
    note: "全部 32 项单测通过 · 改动 4 个文件",
    took: "1m 58s",
    cost: 0.24,
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    approach: "增量补丁最小改动",
    icon: <OpenAI size={16} />,
    status: "done",
    progress: 1,
    score: 95,
    note: "全部 32 项单测通过 · 仅改动 2 个文件",
    took: "1m 22s",
    cost: 0.19,
  },
  {
    id: "deepseek",
    name: "DeepSeek R1",
    approach: "缓存查询结果",
    icon: <DeepSeek.Color size={16} />,
    status: "running",
    progress: 0.68,
    step: "正在验证并发写入一致性 14/20",
    cost: 0.09,
  },
];

export function ParallelAttemptsClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[660px]">
      <ParallelAttempts
        surface="classic"
        title="Best of 3"
        task="优化订单锁并发重试逻辑"
        attempts={CLASSIC_ATTEMPTS}
      />
    </div>
  );
}
