import type { ContextRingData } from "@matt-ui/ui";

export const CONTEXT_RING_MAX = 200_000;

export interface ContextRingCase {
  label: string;
  data?: ContextRingData;
  targetHint?: string;
}

export const CONTEXT_RING_CASES: readonly ContextRingCase[] = [
  {
    label: "日常对话",
    data: { used: 62_000, max: CONTEXT_RING_MAX },
    targetHint: "自动压缩目标 160.0K",
  },
  {
    label: "长会话",
    data: { used: 152_000, max: CONTEXT_RING_MAX, paceAt: 0.6 },
    targetHint: "自动压缩目标 160.0K",
  },
  {
    label: "接近满载",
    data: { used: 190_000, max: CONTEXT_RING_MAX, paceAt: 0.45 },
    targetHint: "自动压缩目标 160.0K",
  },
  { label: "尚无数据" },
];

export const SAMPLE_RING_DATA: ContextRingData = {
  used: 128_000,
  max: CONTEXT_RING_MAX,
  paceAt: 0.55,
};

export interface SessionTelemetryResponse {
  model: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    contextWindow: number;
  };
  paceBudgetRatio: number;
}

export const TELEMETRY_API_RESPONSE: SessionTelemetryResponse = {
  model: "matt-pro",
  usage: {
    promptTokens: 134_200,
    completionTokens: 19_800,
    contextWindow: 200_000,
  },
  paceBudgetRatio: 0.6,
};

export const toContextRingData = (res: SessionTelemetryResponse): ContextRingData => ({
  used: res.usage.promptTokens + res.usage.completionTokens,
  max: res.usage.contextWindow,
  paceAt: res.paceBudgetRatio,
});
