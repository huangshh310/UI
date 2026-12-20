import type {
  ReasonKindConfig,
  ReasonModel,
  ReasonSource,
  ReasonStep,
  ReasoningSummaryData,
} from "@matt-ui/ui";
import { ShieldCheck } from "lucide-react";

export const FULL_STEPS: ReasonStep[] = [
  { id: "s1", kind: "search", label: "检索限流文档与配额规则", ms: 1800, model: "claude" },
  { id: "s2", kind: "search", label: "检索 GitHub 429 报错记录", ms: 1500, model: "claude" },
  { id: "s3", kind: "analyze", label: "对比三档套餐限流阈值", ms: 2200, model: "grok" },
  { id: "s4", kind: "code", label: "编写指数退避重试逻辑", ms: 1600, model: "gpt" },
  { id: "s5", kind: "test", label: "在沙箱环境回放压测", ms: 2600, model: "gpt" },
  { id: "s6", kind: "test", label: "确认峰值维持在配额以下", ms: 1100, model: "gpt" },
];

export const BASIC_MODELS: ReasonModel[] = [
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

export const BASIC_SOURCES: ReasonSource[] = [
  { id: "gh", name: "GitHub", detail: "11 issues · 3 PRs", href: "https://github.com" },
  { id: "nt", name: "Notion", detail: "API limits 规范", href: "https://notion.so" },
  { id: "ln", name: "Linear", detail: "6 条工单", href: "https://linear.app" },
  { id: "fg", name: "Figma", detail: "限流横幅设计稿", href: "https://figma.com" },
];

export const BASIC_SUMMARY_DATA: ReasoningSummaryData = {
  steps: FULL_STEPS,
  models: BASIC_MODELS,
  sources: BASIC_SOURCES,
  sourceCount: 24,
};

export const CLASSIC_SUMMARY_DATA: ReasoningSummaryData = {
  steps: [
    { id: "c1", kind: "search", label: "读取网关限流中间件源码", ms: 1600, model: "claude" },
    { id: "c2", kind: "analyze", label: "定位并发令牌桶竞争条件", ms: 2100, model: "claude" },
    { id: "c3", kind: "code", label: "生成原子 Lua 令牌扣减脚本", running: true, model: "gpt" },
  ],
  models: [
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
  ],
};

export const CUSTOM_KINDS: Record<string, ReasonKindConfig> = {
  search: { label: "检索", color: "#f04438" },
  analyze: { label: "分析", color: "#e8b000" },
  code: { label: "编码", color: "#5fc88a" },
  audit: { label: "安全复核", color: "#8b5cf6", icon: <ShieldCheck className="size-[13px]" /> },
};

export const EXT_SUMMARY_DATA: ReasoningSummaryData = {
  steps: [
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
  ],
  models: [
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
  ],
  sources: [
    { id: "gw", name: "Gateway Logs", detail: "142 条 429 记录" },
    { id: "spec", name: "SLA Spec", detail: "v2.4 配额基线", href: "https://example.com/sla" },
  ],
  sourceCount: 12,
};

export interface TraceApiResponse {
  spans: { key: string; phase: string; title: string; durationMs: number; worker: string }[];
  workers: { key: string; title: string; tier: "medium" | "high" | "max"; usd: number }[];
  references: { title: string; summary: string; url?: string }[];
}

export const RAW_TRACE_RESPONSE: TraceApiResponse = {
  spans: [
    {
      key: "sp1",
      phase: "search",
      title: "Scan gateway rate-limit docs",
      durationMs: 1500,
      worker: "m1",
    },
    {
      key: "sp2",
      phase: "analyze",
      title: "Compare burst quota tiers",
      durationMs: 1900,
      worker: "m1",
    },
    {
      key: "sp3",
      phase: "code",
      title: "Implement jittered exponential backoff",
      durationMs: 2100,
      worker: "m2",
    },
  ],
  workers: [
    { key: "m1", title: "Claude Opus", tier: "high", usd: 0.05 },
    { key: "m2", title: "GPT-5.5", tier: "max", usd: 0.07 },
  ],
  references: [
    { title: "Rate Limit RFC", summary: "v3 quota rules", url: "https://example.com/rfc" },
  ],
};

export const toReasoningSummary = (res: TraceApiResponse): ReasoningSummaryData => ({
  steps: res.spans.map((span) => ({
    id: span.key,
    kind: span.phase,
    label: span.title,
    ms: span.durationMs,
    model: span.worker,
  })),
  models: res.workers.map((worker) => ({
    id: worker.key,
    name: worker.title,
    effort: worker.tier,
    cost: worker.usd,
  })),
  sources: res.references.map((ref, idx) => ({
    id: `ref-${idx}`,
    name: ref.title,
    detail: ref.summary,
    href: ref.url,
  })),
});
