"use client";

import { ReasoningSummary, type ReasonModel, type ReasonStep } from "@matt-ui/ui";

const LIVE_STEPS: ReasonStep[] = [
  { id: "c1", kind: "search", label: "读取网关限流中间件源码", ms: 1600, model: "claude" },
  { id: "c2", kind: "analyze", label: "定位并发令牌桶竞争条件", ms: 2100, model: "claude" },
  { id: "c3", kind: "code", label: "生成原子 Lua 令牌扣减脚本", running: true, model: "gpt" },
];

const MODELS: ReasonModel[] = [
  {
    id: "claude",
    name: "Claude Opus 5.5",
    effort: "high",
    role: "根因定位",
    provider: "Anthropic",
    tokens: { input: 11200, output: 3100 },
    cost: 0.04,
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    effort: "max",
    role: "补丁生成",
    provider: "OpenAI",
    tokens: { input: 6800, output: 1900 },
    cost: 0.03,
  },
];

export function ReasoningSummaryClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[460px]">
      <ReasoningSummary
        surface="classic"
        steps={LIVE_STEPS}
        models={MODELS}
        running
        estimate={9000}
        defaultOpen
        agent={{ id: "classic-agent" }}
      />
    </div>
  );
}
