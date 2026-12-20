import Azure from "@lobehub/icons/es/Azure";
import Bedrock from "@lobehub/icons/es/Bedrock";
import Claude from "@lobehub/icons/es/Claude";
import Gemini from "@lobehub/icons/es/Gemini";
import Grok from "@lobehub/icons/es/Grok";
import OpenAI from "@lobehub/icons/es/OpenAI";
import OpenRouter from "@lobehub/icons/es/OpenRouter";
import VertexAI from "@lobehub/icons/es/VertexAI";
import XAI from "@lobehub/icons/es/XAI";
import type { ChainEnd, FallbackAttempt, FallbackChainData } from "@matt-ui/motion";
import { HubSpotLogo, SlackLogo } from "@/demos/agent-mailroom/logos";

export const FALLBACK_BASE_ATTEMPTS: FallbackAttempt[] = [
  {
    id: "a",
    model: "Claude Opus 5.5",
    provider: "AWS Bedrock",
    providerLogo: <Bedrock.Color size={16} />,
    logo: <Claude.Color size={16} />,
    region: "us-east-1",
    status: "failed",
    reason: "限流 · 429",
    duration: 1600,
    timeout: 5000,
    cost: 0,
  },
  {
    id: "b",
    model: "GPT-6",
    provider: "Azure OpenAI",
    providerLogo: <Azure.Color size={16} />,
    logo: <OpenAI size={16} />,
    status: "failed",
    reason: "请求超时",
    duration: 5000,
    timeout: 5000,
    cost: 0.0006,
  },
  {
    id: "c",
    model: "Gemini 3.8 Pro",
    provider: "Google Vertex",
    providerLogo: <VertexAI.Color size={16} />,
    logo: <Gemini.Color size={16} />,
    status: "answered",
    note: "412 tokens",
    duration: 1900,
    timeout: 5000,
    cost: 0.0021,
  },
  {
    id: "d",
    model: "Grok 4",
    logo: <Grok size={16} />,
    providerLogo: <XAI size={16} />,
    provider: "xAI",
    status: "skipped",
    timeout: 5000,
  },
];

export const FALLBACK_REQUEST_END: ChainEnd = {
  name: "HubSpot · #4821",
  logo: <OpenRouter size={16} />,
  details: [{ label: "来源", value: <HubSpotLogo /> }],
  text: "汇总结账异常工单并定位受影响用户范围。",
};

export const FALLBACK_RESPONSE_END: ChainEnd = {
  name: "Slack · #support-escalations",
  logo: <SlackLogo />,
  text: "欧盟区信用卡结账持续失败，支付团队已介入排查。",
};

export const FALLBACK_SETTLED_DATA: FallbackChainData = {
  route: "openrouter/auto",
  request: FALLBACK_REQUEST_END,
  response: FALLBACK_RESPONSE_END,
  attempts: FALLBACK_BASE_ATTEMPTS,
};

export function attemptsAtTime(ms: number, failAll: boolean): FallbackAttempt[] {
  let start = 0;
  return FALLBACK_BASE_ATTEMPTS.map((base, index): FallbackAttempt => {
    const model: FallbackAttempt =
      failAll && index >= 2
        ? {
            ...base,
            status: "failed",
            reason: "服务不可用 · 503",
            duration: 1200,
            note: undefined,
          }
        : base;
    const from = start;
    start += model.duration ?? 0;
    if (ms >= start) return model;
    const trying = ms >= from;
    return {
      ...model,
      status: trying ? "trying" : "waiting",
      startedAt: trying ? from : undefined,
      cost: undefined,
      reason: undefined,
      duration: undefined,
      note: undefined,
    };
  });
}

export interface GatewayTraceResponse {
  routerKey: string;
  ingress: string;
  egress: string;
  hops: {
    id: string;
    modelName: string;
    vendor: string;
    outcome: "failed" | "answered" | "skipped";
    latencyMs?: number;
    budgetMs: number;
    usd?: number;
    errorText?: string;
    tokenSummary?: string;
  }[];
}

export const GATEWAY_TRACE_RESPONSE: GatewayTraceResponse = {
  routerKey: "edge-gateway/eu-prod",
  ingress: "订单风控服务",
  egress: "工单机器人",
  hops: [
    {
      id: "hop-1",
      modelName: "Claude Sonnet 4.6",
      vendor: "Anthropic",
      outcome: "failed",
      latencyMs: 920,
      budgetMs: 4000,
      usd: 0,
      errorText: "429 并发超限",
    },
    {
      id: "hop-2",
      modelName: "GPT-5 Mini",
      vendor: "OpenAI",
      outcome: "answered",
      latencyMs: 1450,
      budgetMs: 4000,
      usd: 0.0014,
      tokenSummary: "318 tokens",
    },
    {
      id: "hop-3",
      modelName: "Gemini 3 Flash",
      vendor: "Google",
      outcome: "skipped",
      budgetMs: 4000,
    },
  ],
};

export function toFallbackChainData(trace: GatewayTraceResponse): FallbackChainData {
  return {
    route: trace.routerKey,
    request: { name: trace.ingress },
    response: { name: trace.egress },
    attempts: trace.hops.map((hop) => ({
      id: hop.id,
      model: hop.modelName,
      provider: hop.vendor,
      status: hop.outcome,
      duration: hop.latencyMs,
      timeout: hop.budgetMs,
      cost: hop.usd,
      reason: hop.errorText,
      note: hop.tokenSummary,
    })),
  };
}
