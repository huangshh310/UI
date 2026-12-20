import { Claude, DeepSeek, Gemini, Grok, OpenAI } from "@lobehub/icons";
import type { ModelRouterData, RouterModel, RouterPolicy, RouterStrategy } from "@matt-ui/ui";

export const GATEWAY_MODELS: readonly RouterModel[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    logo: <Claude.Color size={15} />,
    color: "#f04438",
    p95: 2.16,
    cost: 0.0126,
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    provider: "OpenAI",
    logo: <OpenAI size={15} />,
    color: "#e8b000",
    p95: 1.34,
    cost: 0.0048,
  },
  {
    id: "gemini",
    name: "Gemini 3 Flash",
    provider: "Google",
    logo: <Gemini.Color size={15} />,
    color: "#5fc88a",
    p95: 0.64,
    cost: 0.0007,
  },
  {
    id: "grok",
    name: "Grok 5 Fast",
    provider: "xAI",
    logo: <Grok size={15} />,
    color: "#0190fe",
    p95: 1.09,
    cost: 0.0019,
  },
];

export const GATEWAY_STRATEGIES: readonly RouterStrategy[] = [
  { id: "cost", label: "成本优先", shares: { opus: 6, gpt: 21, gemini: 49, grok: 24 } },
  { id: "balanced", label: "均衡", shares: { opus: 17, gpt: 42, gemini: 27, grok: 14 } },
  { id: "quality", label: "质量优先", shares: { opus: 58, gpt: 30, gemini: 8, grok: 4 } },
];

export const INITIAL_POLICY: RouterPolicy = {
  strategy: "balanced",
  fallback: { enabled: true, from: "opus", to: "gpt" },
};

export const INITIAL_ROUTER_DATA: ModelRouterData = {
  models: GATEWAY_MODELS,
  strategies: GATEWAY_STRATEGIES,
  live: INITIAL_POLICY,
  version: 14,
  environment: "chat-prod",
};

export const CLASSIC_MODELS: readonly RouterModel[] = [
  ...GATEWAY_MODELS.slice(0, 3),
  {
    id: "deepseek",
    name: "DeepSeek R1",
    provider: "DeepSeek",
    logo: <DeepSeek.Color size={15} />,
    color: "#0190fe",
    p95: 1.18,
    cost: 0.0014,
  },
];

export const CLASSIC_STRATEGIES: readonly RouterStrategy[] = [
  { id: "cost", label: "成本优先", shares: { opus: 6, gpt: 21, gemini: 49, deepseek: 24 } },
  { id: "balanced", label: "均衡", shares: { opus: 17, gpt: 42, gemini: 27, deepseek: 14 } },
  { id: "quality", label: "质量优先", shares: { opus: 58, gpt: 30, gemini: 8, deepseek: 4 } },
];

export const INITIAL_CLASSIC_DATA: ModelRouterData = {
  models: CLASSIC_MODELS,
  strategies: CLASSIC_STRATEGIES,
  live: INITIAL_POLICY,
  version: 8,
  environment: "agent-eu",
};

export interface GatewayConfigResponse {
  cluster: string;
  revision: number;
  activeRule: string;
  failover: { on: boolean; primary: string; backup: string };
  upstreams: {
    key: string;
    displayName: string;
    vendor: string;
    p95Sec: number;
    usdPer1k: number;
  }[];
  profiles: { code: string; title: string; weights: Record<string, number> }[];
}

export const RAW_GATEWAY_RESPONSE: GatewayConfigResponse = {
  cluster: "ap-east-gateway",
  revision: 21,
  activeRule: "balanced",
  failover: { on: true, primary: "opus", backup: "gpt" },
  upstreams: [
    {
      key: "opus",
      displayName: "Claude Opus 5.5",
      vendor: "Anthropic",
      p95Sec: 2.16,
      usdPer1k: 0.0126,
    },
    { key: "gpt", displayName: "GPT-5.5", vendor: "OpenAI", p95Sec: 1.34, usdPer1k: 0.0048 },
    {
      key: "gemini",
      displayName: "Gemini 3 Flash",
      vendor: "Google",
      p95Sec: 0.64,
      usdPer1k: 0.0007,
    },
  ],
  profiles: [
    { code: "economy", title: "省钱", weights: { opus: 10, gpt: 25, gemini: 65 } },
    { code: "balanced", title: "均衡", weights: { opus: 25, gpt: 45, gemini: 30 } },
    { code: "flagship", title: "旗舰", weights: { opus: 65, gpt: 25, gemini: 10 } },
  ],
};
