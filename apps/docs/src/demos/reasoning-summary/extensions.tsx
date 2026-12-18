"use client";

import {
  ReasoningSummary,
  type ReasonKindConfig,
  type ReasonModel,
  type ReasonSource,
  type ReasonStep,
} from "@matt-ui/ui";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";

const CUSTOM_KINDS: Record<string, ReasonKindConfig> = {
  search: { label: "检索", color: "#f04438" },
  analyze: { label: "分析", color: "#e8b000" },
  code: { label: "编码", color: "#5fc88a" },
  audit: { label: "安全复核", color: "#8b5cf6", icon: <ShieldCheck className="size-[13px]" /> },
};

const EXT_STEPS: ReasonStep[] = [
  {
    id: "e1",
    kind: "search",
    label: "扫描租户配额策略与调用日志",
    ms: 1400,
    model: "claude",
    tokens: 9200,
    cost: 0.03,
    confidence: 0.96,
    detail: "从近 24 小时网关日志中抽取 142 条 429 峰值记录并按租户聚合。",
  },
  {
    id: "e2",
    kind: "analyze",
    label: "拟合突发流量分布与退避参数",
    ms: 2300,
    model: "grok",
    tokens: 12400,
    cost: 0.04,
    confidence: 0.91,
    detail: "采用抖动指数退避（base 400ms, cap 8s）可将重试雪崩峰值压降 62%。",
  },
  {
    id: "e3",
    kind: "code",
    label: "输出限流器补丁与回归用例",
    ms: 1900,
    model: "gpt",
    tokens: 15800,
    cost: 0.06,
    confidence: 0.95,
    detail: "更新 tokenBucket.ts 并在 vitest 中补齐 4 组并发竞争断言。",
  },
  {
    id: "e4",
    kind: "audit",
    label: "复核降级策略与凭证隔离边界",
    ms: 1300,
    model: "claude",
    tokens: 7100,
    cost: 0.02,
    confidence: 0.98,
    detail: "确认降级路径不透传内部租户密钥且满足 300ms SLA 上界。",
  },
];

const MODELS: ReasonModel[] = [
  {
    id: "claude",
    name: "Claude Opus 5.5",
    effort: "high",
    role: "检索复核",
    provider: "Anthropic",
    tokens: { input: 12400, output: 3900, cached: 5800 },
    cost: 0.05,
    note: "命中 47% Prompt 缓存，负责日志检索与安全复核",
  },
  {
    id: "grok",
    name: "Grok 5",
    effort: "medium",
    role: "数值建模",
    provider: "xAI",
    tokens: { input: 9600, output: 2800 },
    cost: 0.04,
    note: "负责拟合突发流量模型与退避参数",
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    effort: "max",
    role: "代码实现",
    provider: "OpenAI",
    tokens: { input: 11200, output: 4600, cached: 4200 },
    cost: 0.06,
    note: "负责生成补丁代码与并发回归用例",
  },
];

const SOURCES: ReasonSource[] = [
  { id: "gw", name: "Gateway Logs", detail: "142 条 429 记录" },
  { id: "spec", name: "SLA Spec", detail: "v2.4 配额基线", href: "https://example.com/sla" },
];

export function ReasoningSummaryExtensionsDemo() {
  const [lastCopied, setLastCopied] = useState<string>("");

  return (
    <div className="mx-auto flex w-full max-w-[500px] flex-col gap-2.5">
      <ReasoningSummary
        steps={EXT_STEPS}
        models={MODELS}
        sources={SOURCES}
        sourceCount={12}
        kinds={CUSTOM_KINDS}
        defaultOpen
        showMetrics
        metricModes={["time", "tokens", "cost"]}
        copyable
        onCopySummary={(md) =>
          setLastCopied(`已导出 ${md.split("\n").length} 行 Markdown 推理摘要`)
        }
        agent={{ id: "audit-orchestrator", color: "#6547d4" }}
      />
      <p className="m-0 text-xs text-muted-foreground">
        {lastCopied ||
          "点击顶部耗时/Tokens/费用切换视图，点击推理步骤可展开推理细节，支持一键导出 Markdown"}
      </p>
    </div>
  );
}
