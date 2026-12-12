"use client";

/**
 * 示例：TraceWaterfall 以 live 模式复现一次发布页面上线运行。
 * 编排者下嵌套规划、研究、写作与编码子代理；运行中的 LLM 条带随内部时钟伸长，
 * now 竖线右移，失败工具以红色呈现，最慢调用带「最慢」徽标，子代理子树可用 chevron 折叠。
 */
import { TraceWaterfall } from "@matt-ui/ui";
import type { TraceWaterfallSpan } from "@matt-ui/ui";

const START = 1_765_500_000_000;
const NOW = START + 43_000;

const ROOT: TraceWaterfallSpan = {
  id: "run",
  name: "Orchestrator",
  kind: "agent",
  status: "running",
  start: START,
  model: "Opus 5.5",
  detail: "周五前上线新的定价页面",
  children: [
    {
      id: "plan",
      name: "Plan the launch",
      kind: "llm",
      status: "done",
      start: START + 300,
      end: START + 7_200,
      model: "Opus 5.5",
      cost: 0.12,
      tokensIn: 3_100,
      tokensOut: 940,
      detail: "拆解为调研、文案与结账修复三步",
    },
    {
      id: "researcher",
      name: "Researcher",
      kind: "agent",
      status: "done",
      start: START + 7_500,
      end: START + 24_800,
      model: "Sonnet 5.5",
      cost: 0.07,
      children: [
        {
          id: "search-linear",
          name: "web_search",
          kind: "tool",
          status: "done",
          start: START + 8_000,
          end: START + 13_400,
          cost: 0.005,
          detail: "检索 Linear 定价页结构",
        },
        {
          id: "search-notion",
          name: "web_search",
          kind: "tool",
          status: "done",
          start: START + 8_600,
          end: START + 15_800,
          cost: 0.005,
          detail: "检索 Notion 定价页层级",
        },
        {
          id: "synthesize",
          name: "llm.synthesize",
          kind: "llm",
          status: "done",
          start: START + 16_200,
          end: START + 24_200,
          model: "Sonnet 5.5",
          cost: 0.06,
          tokensIn: 12_400,
          tokensOut: 2_100,
          input: "对比两份定价页结构",
          output: "三档定价 + 用量表为最优结构",
        },
      ],
    },
    {
      id: "coder",
      name: "Coder",
      kind: "agent",
      status: "running",
      start: START + 25_100,
      model: "GPT-6 Sol",
      cost: 0.14,
      children: [
        {
          id: "branch",
          name: "create_branch",
          kind: "tool",
          status: "done",
          start: START + 25_600,
          end: START + 27_700,
          detail: "GitHub · feat/pricing-page",
        },
        {
          id: "checkout",
          name: "run_checkout_tests",
          kind: "tool",
          status: "failed",
          start: START + 28_000,
          end: START + 36_400,
          error: "2 个结账用例超时，未应用的优惠券未生效",
        },
        {
          id: "fix",
          name: "llm.fix",
          kind: "llm",
          status: "running",
          start: START + 37_000,
          model: "GPT-6 Sol",
          cost: 0.09,
          tokensIn: 18_600,
          detail: "正在重写优惠券应用逻辑",
        },
      ],
    },
  ],
};

export default function TraceWaterfallBasicDemo() {
  return (
    <TraceWaterfall className="max-w-2xl" root={ROOT} now={NOW} live title="Trace · 上线定价页面" />
  );
}
