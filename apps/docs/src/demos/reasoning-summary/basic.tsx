"use client";

import {
  ReasoningSummary,
  type ReasonModel,
  type ReasonSource,
  type ReasonStep,
} from "@matt-ui/ui";
import { Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

const FULL_STEPS: ReasonStep[] = [
  { id: "s1", kind: "search", label: "检索限流文档与配额规则", ms: 1800, model: "claude" },
  { id: "s2", kind: "search", label: "检索 GitHub 429 报错记录", ms: 1500, model: "claude" },
  { id: "s3", kind: "analyze", label: "对比三档套餐限流阈值", ms: 2200, model: "grok" },
  { id: "s4", kind: "code", label: "编写指数退避重试逻辑", ms: 1600, model: "gpt" },
  { id: "s5", kind: "test", label: "在沙箱环境回放压测", ms: 2600, model: "gpt" },
  { id: "s6", kind: "test", label: "确认峰值维持在配额以下", ms: 1100, model: "gpt" },
];

const MODELS: ReasonModel[] = [
  {
    id: "claude",
    name: "Claude Opus 5.5",
    effort: "medium",
    role: "资料检索",
    provider: "Anthropic",
    tokens: { input: 16200, output: 4300 },
    cost: 0.06,
    note: "负责长文档与历史 Issue 串联阅读",
  },
  {
    id: "grok",
    name: "Grok 5",
    effort: "high",
    role: "数据分析",
    provider: "xAI",
    tokens: { input: 8400, output: 2400 },
    cost: 0.03,
    note: "负责跨来源配额与成本数值比对",
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    effort: "max",
    role: "编码求解",
    provider: "OpenAI",
    tokens: { input: 20400, output: 7600 },
    cost: 0.09,
    note: "负责编写退避代码并运行沙箱测试",
  },
];

const SOURCES: ReasonSource[] = [
  { id: "gh", name: "GitHub", detail: "11 issues · 3 PRs", href: "https://github.com" },
  { id: "nt", name: "Notion", detail: "API limits 规范", href: "https://notion.so" },
  { id: "ln", name: "Linear", detail: "6 条工单", href: "https://linear.app" },
  { id: "fg", name: "Figma", detail: "限流横幅设计稿", href: "https://figma.com" },
];

export function ReasoningSummaryBasicDemo() {
  const [stepCount, setStepCount] = useState(FULL_STEPS.length);
  const running = stepCount < FULL_STEPS.length;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(
      () => setStepCount((n) => Math.min(FULL_STEPS.length, n + 1)),
      900,
    );
    return () => window.clearInterval(id);
  }, [running]);

  const activeSteps = FULL_STEPS.slice(0, stepCount).map((s, idx) =>
    running && idx === stepCount - 1 ? { ...s, running: true, ms: undefined } : s,
  );

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-3">
      <ReasoningSummary
        steps={activeSteps}
        models={MODELS}
        sources={SOURCES}
        sourceCount={24}
        running={running}
        estimate={11_000}
        agent={{ id: "reasoning-core" }}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>点击阶段锁定高亮、点击模型展开详情，或查看来源与步骤清单</span>
        <button
          type="button"
          onClick={() => setStepCount(running ? FULL_STEPS.length : 2)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
        >
          {running ? <RotateCcw className="size-3" /> : <Play className="size-3" />}
          <span>{running ? "跳过至完成" : "回放流式推理"}</span>
        </button>
      </div>
    </div>
  );
}
