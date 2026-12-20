import Claude from "@lobehub/icons/es/Claude";
import Gemini from "@lobehub/icons/es/Gemini";
import type { CostStep, CostWaterfallData } from "@matt-ui/ui";
import { FileText, Globe, Search } from "lucide-react";

const writerIcon = <Claude.Color size={14} />;
const researchIcon = <Gemini.Color size={14} />;
const searchIcon = <Search aria-hidden="true" size={12} className="text-context-tool" />;
const webIcon = <Globe aria-hidden="true" size={12} className="text-trail" />;

const researchSteps: CostStep[] = [
  {
    id: "prices",
    name: "web_search",
    kind: "tool",
    status: "done",
    detail: "API pricing",
    icon: searchIcon,
    cost: 0.01,
    duration: 1300,
    input: "Model API pricing per million tokens",
    output: "Found 10 pricing pages and 2 changelogs.",
  },
  {
    id: "cache",
    name: "web_search",
    kind: "tool",
    status: "done",
    detail: "cache discounts",
    icon: searchIcon,
    cost: 0.01,
    duration: 1100,
    input: "Cached input rates and minimum eligible prefix",
    output: "Found 5 cache policies.",
  },
  {
    id: "pages",
    name: "fetch_pages",
    kind: "tool",
    status: "done",
    detail: "9 pages",
    icon: webIcon,
    duration: 2100,
    input: "Read the selected rate cards and policies.",
    output: "Parsed 9 sources. All prices use USD.",
  },
  {
    id: "sources",
    name: "Summarize sources",
    kind: "llm",
    status: "done",
    model: "Gemini 3.8 Flash",
    icon: researchIcon,
    duration: 3600,
    cost: 0.014,
    tokensIn: 38360,
    tokensOut: 1280,
    input: "Normalize text generation, caching and batch rates.",
    output: "Rate card ready. Cached input and generated output have distinct rates.",
  },
];

const reviewSteps: CostStep[] = [
  {
    id: "facts",
    name: "Check facts",
    kind: "llm",
    status: "done",
    model: "Haiku 5.5",
    icon: writerIcon,
    duration: 2000,
    cost: 0.031,
    tokensIn: 26000,
    tokensOut: 700,
    input: "Compare the draft with the source table.",
    output: "All rates match. Flag the cache lifetime in the examples.",
  },
  {
    id: "links",
    name: "check_links",
    kind: "tool",
    status: "failed",
    detail: "31 links",
    icon: webIcon,
    duration: 1100,
    input: "Validate the links in the footnotes.",
    error: "One source timed out. The remaining 30 links are reachable.",
  },
];

export const RUN_STEPS: CostStep[] = [
  {
    id: "plan",
    name: "Plan the report",
    kind: "llm",
    status: "done",
    model: "Opus 5.5",
    icon: writerIcon,
    tokensIn: 4120,
    tokensOut: 960,
    cost: 0.044,
    duration: 3000,
    input: "Compare the cost of running a document assistant across five model APIs.",
    output:
      "1. Collect rate cards\n2. Estimate a typical run\n3. Check rates and sources\n4. Publish the comparison",
  },
  {
    id: "research",
    name: "Researcher",
    kind: "agent",
    status: "done",
    model: "Gemini 3.8 Flash",
    icon: researchIcon,
    duration: 8500,
    children: researchSteps,
    input: "Collect public rates and normalize their units.",
    output: "Prepared a table for five providers using nine sources.",
  },
  {
    id: "write",
    name: "Write the report",
    kind: "llm",
    status: "done",
    model: "Opus 5.5",
    icon: writerIcon,
    tokensIn: 21800,
    tokensOut: 5600,
    cost: 0.251,
    duration: 7500,
    input:
      "Explain the price difference between a first request and a follow-up with a cached document. Include a worked example.",
    output:
      "The first request pays for the entire document. A follow-up can reuse the prefix, so most of its cost comes from the answer.",
  },
  {
    id: "review",
    name: "Reviewer",
    kind: "agent",
    status: "done",
    model: "Haiku 5.5",
    icon: writerIcon,
    duration: 3300,
    children: reviewSteps,
    input: "Verify model rates, calculations and references.",
    output: "One link timed out. Cite the archived source and add cache lifetimes.",
  },
  {
    id: "apply",
    name: "Apply review",
    kind: "llm",
    status: "done",
    model: "Sonnet 5.5",
    icon: writerIcon,
    duration: 2800,
    cost: 0.1,
    tokensIn: 24500,
    tokensOut: 1860,
    input: "Resolve the review notes and use the archived citation.",
    output: "Updated the cache examples and replaced the unavailable link.",
  },
  {
    id: "save",
    name: "Save report",
    kind: "tool",
    status: "done",
    detail: "Reports",
    icon: <FileText aria-hidden="true" size={12} />,
    duration: 875,
    input: "reports/model-pricing.md",
    output: "Saved the report with 31 references.",
  },
];

export const SAMPLE_WATERFALL_DATA: CostWaterfallData = {
  task: "模型 API 计费对比报告",
  runStatus: "done",
  steps: RUN_STEPS,
};

export interface TraceBillingResponse {
  runTitle: string;
  state: "running" | "done" | "failed";
  spans: {
    spanId: string;
    label: string;
    spanType: "llm" | "tool" | "agent";
    ok: boolean;
    modelName?: string;
    promptTokens?: number;
    completionTokens?: number;
    amountUsd?: number;
    elapsedMs?: number;
    request?: string;
    response?: string;
  }[];
}

export const TRACE_API_RESPONSE: TraceBillingResponse = {
  runTitle: "发布前变更审计",
  state: "done",
  spans: [
    {
      spanId: "diff-scan",
      label: "读取变更清单",
      spanType: "tool",
      ok: true,
      elapsedMs: 420,
      request: "git diff --stat origin/main",
      response: "18 files changed, 420 insertions(+), 136 deletions(-)",
    },
    {
      spanId: "policy-eval",
      label: "安全策略审计",
      spanType: "llm",
      ok: true,
      modelName: "matt-pro",
      promptTokens: 18_400,
      completionTokens: 2_150,
      amountUsd: 0.086,
      elapsedMs: 3200,
      request: "Audit authentication, CSP and dependency changes.",
      response: "No blocking policy violations detected.",
    },
    {
      spanId: "summary-note",
      label: "生成发布摘要",
      spanType: "llm",
      ok: true,
      modelName: "matt-fast",
      promptTokens: 6_200,
      completionTokens: 980,
      amountUsd: 0.019,
      elapsedMs: 1450,
      request: "Draft concise release summary for changelog.",
      response: "Release summary ready for review.",
    },
  ],
};

export const toCostWaterfallData = (res: TraceBillingResponse): CostWaterfallData => ({
  task: res.runTitle,
  runStatus: res.state,
  steps: res.spans.map((span) => ({
    id: span.spanId,
    name: span.label,
    kind: span.spanType,
    status: span.ok ? "done" : "failed",
    model: span.modelName,
    tokensIn: span.promptTokens,
    tokensOut: span.completionTokens,
    cost: span.amountUsd,
    duration: span.elapsedMs,
    input: span.request,
    output: span.response,
  })),
});

export const formatUsd = (amount: number): string =>
  `${amount < 0 ? "-" : ""}$${Math.abs(amount).toFixed(amount !== 0 && Math.abs(amount) < 0.01 ? 3 : 2)}`;
