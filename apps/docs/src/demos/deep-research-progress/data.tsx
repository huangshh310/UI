import type { ReactNode } from "react";
import type {
  DeepResearchProgressData,
  ResearchAgent,
  ResearchSection,
  ResearchSource,
} from "@matt-ui/motion";
import Claude from "@lobehub/icons/es/Claude";
import Gemini from "@lobehub/icons/es/Gemini";
import OpenAI from "@lobehub/icons/es/OpenAI";
import Microsoft from "@lobehub/icons/es/Microsoft";
import Figma from "@lobehub/icons/es/Figma";
import GoogleCloud from "@lobehub/icons/es/GoogleCloud";
import Aws from "@lobehub/icons/es/Aws";
import Vercel from "@lobehub/icons/es/Vercel";
import Github from "@lobehub/icons/es/Github";
import { StripeLogo, IntercomLogo } from "@/demos/agent-mailroom/logos";
import { AgentGlyph } from "@/demos/agent-glyph";

const LOGOS: Record<string, ReactNode> = {
  "stripe.com": <StripeLogo />,
  "github.blog": <Github size={14} />,
  "figma.com": <Figma.Color size={14} />,
  "atlassian.com": (
    <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" className="fill-trail-strong">
      <path d="M7.12 11.084a.683.683 0 00-1.16.126L.075 22.974a.703.703 0 00.63 1.018h8.19a.678.678 0 00.63-.39c1.767-3.65.696-9.203-2.406-12.52zM11.434.386a15.515 15.515 0 00-.906 15.317l3.95 7.9a.703.703 0 00.628.388h8.19a.678.678 0 00.63-1.017L12.63.38a.664.664 0 00-1.196.006z" />
    </svg>
  ),
  "vercel.com": <Vercel size={14} />,
  "microsoft.com": <Microsoft.Color size={14} />,
  "intercom.com": <IntercomLogo />,
  "salesforce.com": (
    <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" className="fill-trail">
      <path d="M10.006 5.415a4.195 4.195 0 013.045-1.306c1.56 0 2.954.9 3.69 2.205.63-.3 1.35-.45 2.1-.45 2.85 0 5.159 2.34 5.159 5.22s-2.31 5.22-5.176 5.22c-.345 0-.69-.044-1.02-.104a3.75 3.75 0 01-3.3 1.95c-.6 0-1.155-.15-1.65-.375A4.314 4.314 0 018.88 20.4a4.302 4.302 0 01-4.05-2.82c-.27.062-.54.076-.825.076-2.204 0-4.005-1.8-4.005-4.05 0-1.5.811-2.805 2.01-3.51-.255-.57-.39-1.2-.39-1.846 0-2.58 2.1-4.65 4.65-4.65 1.53 0 2.85.705 3.72 1.8" />
    </svg>
  ),
  "zendesk.com": (
    <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.914 2.904V16.29L24 2.905H12.914zM0 2.906C0 5.966 2.483 8.45 5.543 8.45s5.542-2.484 5.543-5.544H0zm11.086 4.807L0 21.096h11.086V7.713zm7.37 7.84c-3.063 0-5.542 2.48-5.542 5.543H24c0-3.06-2.48-5.543-5.543-5.543z" />
    </svg>
  ),
  "openai.com": <OpenAI size={14} />,
  "claude.com": <Claude.Color size={14} />,
  "ai.google.dev": <Gemini.Color size={14} />,
  "cloud.google.com": <GoogleCloud.Color size={14} />,
  "aws.amazon.com": <Aws.Color size={14} />,
};

export const RESEARCH_AGENT: ResearchAgent = {
  id: "research",
  name: "研究智能体",
  icon: <AgentGlyph />,
  model: "Claude Opus 5.5",
  logo: <Claude.Color size={13} />,
};

const OUTLINE = [
  ["主流定价模式", "按席位逐步转向额度与用量混合计费"],
  ["头部平台方案对比", "团队版普遍包含月度起步额度"],
  ["按结果付费模式", "客服场景开始按已解决会话计费"],
  ["模型成本与毛利结构", "长上下文显著改变盈亏平衡点"],
  ["推荐定价策略", "基础套餐打包额度并设置超额上限"],
] as const;

export const READING_LIST = [
  [
    "Billing for AI products",
    "stripe.com",
    "Meter requests and charge for usage above a base allowance.",
  ],
  [
    "Premium requests in Copilot",
    "github.blog",
    "Each plan includes a monthly allowance of premium requests.",
  ],
  ["AI credits on every plan", "figma.com", "Members share a workspace balance."],
  ["AI features and pricing", "atlassian.com", "Included credits scale with active seats."],
  [
    "v0 moves to credits",
    "vercel.com",
    "Rather than charging per message, v0 meters token usage against a monthly credit balance.",
  ],
  ["Productivity add-ons", "microsoft.com", "An add-on increases the allowance for a user."],
  ["Customer resolutions", "intercom.com", "Only resolved conversations count toward the bill."],
  ["Agent pricing", "salesforce.com", "An automated action consumes service credits."],
  ["Resolution quality", "zendesk.com", "Success depends on whether the ticket is reopened."],
  ["API pricing", "openai.com", "Input and output tokens have separate rates."],
  ["Model pricing", "claude.com", "Cached requests reduce input cost."],
  ["Batch pricing", "ai.google.dev", "A batch can be processed at a lower rate."],
  ["Credit controls", "vercel.com", "Set a budget for additional usage."],
  ["Cost alerts", "cloud.google.com", "Alerts notify the billing owner."],
  ["Usage dashboards", "aws.amazon.com", "Tag usage by team to track spending."],
] as const;

export function buildResearchData(count: number, deeper: string[]): DeepResearchProgressData {
  const sources: ResearchSource[] = READING_LIST.map(([title, domain, quote], i) => ({
    id: String(i),
    title,
    domain,
    logo: LOGOS[domain],
    full: domain === "stripe.com" || domain === "intercom.com",
    quote,
    mark: quote.split(" ").slice(1, 4).join(" "),
    sections: [String(Math.floor(i / 3))],
    status: i < count ? "read" : i === count ? "reading" : "queued",
  }));

  const sections: ResearchSection[] = OUTLINE.map(([title, summary], i) => {
    const cites = sources.slice(i * 3, Math.min(count, (i + 1) * 3)).map((s) => s.id);
    return {
      id: String(i),
      title,
      summary: cites.length === 3 ? summary : undefined,
      status: cites.length === 3 ? "done" : count >= i * 3 ? "writing" : "queued",
      cites: i === 0 && count >= 4 ? [...cites, "3"] : i === 3 ? ["0", ...cites] : cites,
      words: cites.length === 3 ? 580 : undefined,
      deeper: deeper.includes(String(i)),
    };
  });

  return {
    question: "SaaS 产品如何为 AI 智能体定价？",
    agent: RESEARCH_AGENT,
    elapsed: count * 3 + 63,
    phase: count === READING_LIST.length ? "done" : "running",
    sources,
    sections,
  };
}

export interface ResearchJobApiResponse {
  jobId: string;
  prompt: string;
  elapsedSeconds: number;
  jobState: "running" | "done" | "stopped";
  crawledPages: {
    pageId: string;
    headline: string;
    host: string;
    crawlState: "queued" | "reading" | "read" | "skipped";
    excerpt?: string;
    linkedChapterIds?: string[];
  }[];
  outlineNodes: {
    nodeId: string;
    heading: string;
    nodeState: "queued" | "writing" | "done";
    abstract?: string;
    wordTotal?: number;
    pageIds?: string[];
  }[];
}

export const RESEARCH_JOB_RESPONSE: ResearchJobApiResponse = {
  jobId: "job-2026-884",
  prompt: "Compare multi-region inference latency across cloud GPU tiers",
  elapsedSeconds: 142,
  jobState: "done",
  crawledPages: [
    {
      pageId: "p1",
      headline: "Cloud GPU Latency Benchmarks",
      host: "cloud.google.com",
      crawlState: "read",
      excerpt: "Regional caching trims p95 time-to-first-token by 38%.",
      linkedChapterIds: ["n1"],
    },
    {
      pageId: "p2",
      headline: "Multi-Region Routing Playbook",
      host: "aws.amazon.com",
      crawlState: "read",
      excerpt: "Active-active routing prevents failover spikes under peak traffic.",
      linkedChapterIds: ["n1", "n2"],
    },
    {
      pageId: "p3",
      headline: "Edge Inference Cold Starts",
      host: "vercel.com",
      crawlState: "read",
      excerpt: "Pre-warmed pools keep tail latency below 180 ms.",
      linkedChapterIds: ["n2"],
    },
  ],
  outlineNodes: [
    {
      nodeId: "n1",
      heading: "Latency baseline by region",
      nodeState: "done",
      abstract: "TTFT drops by nearly 40% with regional prompt caches",
      wordTotal: 1420,
      pageIds: ["p1", "p2"],
    },
    {
      nodeId: "n2",
      heading: "Failover and cold-start mitigation",
      nodeState: "done",
      abstract: "Pre-warmed pools stabilize tail latency during bursts",
      wordTotal: 980,
      pageIds: ["p2", "p3"],
    },
  ],
};

export const toResearchData = (res: ResearchJobApiResponse): DeepResearchProgressData => ({
  question: res.prompt,
  elapsed: res.elapsedSeconds,
  phase: res.jobState,
  sources: res.crawledPages.map((page) => ({
    id: page.pageId,
    title: page.headline,
    domain: page.host,
    logo: LOGOS[page.host],
    status: page.crawlState,
    quote: page.excerpt,
    sections: page.linkedChapterIds,
  })),
  sections: res.outlineNodes.map((node) => ({
    id: node.nodeId,
    title: node.heading,
    status: node.nodeState,
    summary: node.abstract,
    words: node.wordTotal,
    cites: node.pageIds,
  })),
});
