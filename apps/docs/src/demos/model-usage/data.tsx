import type {
  ModelUsageData,
  UsageCompany,
  UsageTaskKindConfig,
  UsageValues,
} from "@matt-ui/motion";
import { BarChart3, Code2, FlaskConical, Search } from "lucide-react";
import { ClaudeIcon, GeminiIcon, OpenAiIcon, XaiIcon } from "../_shared/ai-brand-icons";

export const USAGE_KINDS: Record<string, UsageTaskKindConfig> = {
  search: { label: "检索", color: "var(--ui-destructive)", icon: <Search className="size-3" /> },
  analyze: {
    label: "分析",
    color: "var(--ui-context-tools)",
    icon: <BarChart3 className="size-3" />,
  },
  code: { label: "编码", color: "var(--ui-context-summary)", icon: <Code2 className="size-3" /> },
  test: { label: "测试", color: "var(--ui-trail)", icon: <FlaskConical className="size-3" /> },
};

export const USAGE_COMPANIES: UsageCompany[] = [
  {
    id: "anthropic",
    name: "Anthropic",
    color: "var(--ui-destructive)",
    logo: <ClaudeIcon className="size-3.5" />,
    models: [
      {
        id: "claude-sonnet-4",
        name: "Claude Sonnet 4",
        usage: { tokens: 18400000, cost: 248.6, requests: 14200 },
        tasks: {
          code: { tokens: 11200000, cost: 152.0, requests: 8400 },
          analyze: { tokens: 4600000, cost: 61.2, requests: 3600 },
          search: { tokens: 2600000, cost: 35.4, requests: 2200 },
        },
      },
      {
        id: "claude-haiku-35",
        name: "Claude Haiku 3.5",
        usage: { tokens: 9600000, cost: 31.4, requests: 19800 },
        tasks: {
          search: { tokens: 6100000, cost: 19.8, requests: 12900 },
          test: { tokens: 3500000, cost: 11.6, requests: 6900 },
        },
      },
    ],
  },
  {
    id: "openai",
    name: "OpenAI",
    color: "var(--ui-context-tools)",
    logo: <OpenAiIcon className="size-3.5 text-foreground" />,
    models: [
      {
        id: "gpt-4.1",
        name: "GPT-4.1",
        usage: { tokens: 12100000, cost: 174.2, requests: 11300 },
        tasks: {
          code: { tokens: 6800000, cost: 98.4, requests: 6100 },
          analyze: { tokens: 5300000, cost: 75.8, requests: 5200 },
        },
      },
      {
        id: "o4-mini",
        name: "o4-mini",
        usage: { tokens: 6400000, cost: 58.9, requests: 5400 },
        tasks: {
          test: { tokens: 4200000, cost: 38.7, requests: 3400 },
          code: { tokens: 2200000, cost: 20.2, requests: 2000 },
        },
      },
    ],
  },
  {
    id: "google",
    name: "Google",
    color: "var(--ui-context-summary)",
    logo: <GeminiIcon className="size-3.5" />,
    models: [
      {
        id: "gemini-2.5-pro",
        name: "Gemini 2.5 Pro",
        usage: { tokens: 9800000, cost: 82.4, requests: 6700 },
        tasks: {
          search: { tokens: 5200000, cost: 48.1, requests: 3900 },
          analyze: { tokens: 4600000, cost: 34.3, requests: 2800 },
        },
      },
    ],
  },
  {
    id: "xai",
    name: "xAI",
    color: "var(--ui-trail)",
    logo: <XaiIcon className="size-3.5 text-foreground" />,
    models: [
      {
        id: "grok-3",
        name: "Grok 3",
        usage: { tokens: 5400000, cost: 46.8, requests: 4100 },
        tasks: {
          test: { tokens: 3200000, cost: 27.6, requests: 2500 },
          search: { tokens: 2200000, cost: 19.2, requests: 1600 },
        },
      },
    ],
  },
];

export const USAGE_PREVIOUS: UsageValues = {
  tokens: 49200000,
  cost: 534.0,
  requests: 51800,
};

export const MODEL_USAGE_DATA: ModelUsageData = {
  companies: USAGE_COMPANIES,
  previous: USAGE_PREVIOUS,
  since: "近 30 天",
};

export const MODEL_USAGE_BILLING_DATA: ModelUsageData = {
  companies: USAGE_COMPANIES,
  previous: USAGE_PREVIOUS,
  since: "本月账单周期",
};

export interface BillingSummaryResponse {
  periodNote: string;
  prevTokens: number;
  prevUsd: number;
  prevCalls: number;
  providers: {
    code: string;
    display: string;
    deployments: { id: string; label: string; tok: number; usd: number; calls: number }[];
  }[];
}

export const BILLING_SUMMARY_RESPONSE: BillingSummaryResponse = {
  periodNote: "vs last sprint",
  prevTokens: 18_500_000,
  prevUsd: 210,
  prevCalls: 19_200,
  providers: [
    {
      code: "anthropic",
      display: "Anthropic",
      deployments: [
        { id: "c4", label: "Claude Sonnet 4", tok: 12_400_000, usd: 158, calls: 11_400 },
        { id: "h35", label: "Claude Haiku", tok: 4_100_000, usd: 19, calls: 8_200 },
      ],
    },
    {
      code: "openai",
      display: "OpenAI",
      deployments: [{ id: "g41", label: "GPT-4.1", tok: 7_200_000, usd: 88, calls: 6_300 }],
    },
    {
      code: "google",
      display: "Google",
      deployments: [
        { id: "gem25", label: "Gemini 2.5 Pro", tok: 5_100_000, usd: 44, calls: 4_900 },
      ],
    },
  ],
};

export function toModelUsageData(res: BillingSummaryResponse): ModelUsageData {
  return {
    since: res.periodNote,
    previous: { tokens: res.prevTokens, cost: res.prevUsd, requests: res.prevCalls },
    companies: res.providers.map((p) => ({
      id: p.code,
      name: p.display,
      models: p.deployments.map((d) => ({
        id: d.id,
        name: d.label,
        usage: { tokens: d.tok, cost: d.usd, requests: d.calls },
      })),
    })),
  };
}
