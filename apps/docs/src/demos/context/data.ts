import type { ContextData, ContextSegment } from "@matt-ui/ui";

export const COMPOSER_SEGMENTS: ContextSegment[] = [
  { id: "system", label: "角色与偏好", tokens: 12_000, tone: "primary" },
  { id: "history", label: "多轮对话历史", tokens: 56_000, tone: "signal" },
  { id: "sources", label: "上传 PDF 与网页", tokens: 38_000, tone: "success" },
  { id: "tools", label: "检索结果缓存", tokens: 18_000, tone: "warning" },
];

export const INLINE_CONTEXT_DATA: ContextData = {
  maxTokens: 200_000,
  modelName: "matt-code",
  costLabel: "~$0.031",
  segments: [
    { id: "system", label: "系统提示", tokens: 16_000, tone: "primary" },
    { id: "history", label: "历史对话", tokens: 64_000, tone: "signal" },
    { id: "sources", label: "检索上下文", tokens: 32_000, tone: "success" },
    { id: "tools", label: "工具输出", tokens: 16_000, tone: "warning" },
  ],
};

export const HIGH_WATERMARK_DATA: ContextData = {
  maxTokens: 128_000,
  costLabel: "~$0.068",
  segments: [
    { id: "system", label: "系统提示", tokens: 12_000, tone: "primary" },
    { id: "history", label: "长对话记录", tokens: 68_000, tone: "signal" },
    { id: "tools", label: "工具输出", tokens: 32_000, tone: "warning" },
  ],
};

export const READONLY_GLASS_DATA: ContextData = {
  maxTokens: 200_000,
  segments: [
    { id: "system", label: "系统提示", tokens: 18_000, tone: "primary" },
    { id: "sources", label: "代码库索引", tokens: 42_000, tone: "success" },
  ],
};

export interface TokenTelemetryResponse {
  model: string;
  windowLimit: number;
  estimatedUsd: number;
  buckets: {
    key: string;
    title: string;
    used: number;
    category: "primary" | "signal" | "success" | "warning";
  }[];
}

export const TOKEN_TELEMETRY_RESPONSE: TokenTelemetryResponse = {
  model: "atlas-sonnet-4",
  windowLimit: 200_000,
  estimatedUsd: 0.042,
  buckets: [
    { key: "sys", title: "System prompt", used: 14_000, category: "primary" },
    { key: "chat", title: "Conversation", used: 72_000, category: "signal" },
    { key: "rag", title: "Indexed docs", used: 44_000, category: "success" },
    { key: "tool", title: "Tool outputs", used: 22_000, category: "warning" },
  ],
};

export const toContextData = (res: TokenTelemetryResponse): ContextData => ({
  maxTokens: res.windowLimit,
  modelName: res.model,
  costLabel: `~$${res.estimatedUsd.toFixed(3)}`,
  segments: res.buckets.map((b) => ({
    id: b.key,
    label: b.title,
    tokens: b.used,
    tone: b.category,
  })),
});
