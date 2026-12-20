import type { ContextData, ModelOption } from "@matt-ui/ui";

export const DEMO_MODELS: ModelOption[] = [
  {
    id: "claude-sonnet-4-5",
    name: "Claude Sonnet 4.5",
    provider: "Anthropic",
    providerId: "anthropic",
    description: "日常工程编码与多步 Agent 任务主力模型",
    contextWindow: "200K",
    badge: "推荐",
    capabilities: ["reasoning", "code", "vision"],
  },
  {
    id: "claude-opus-4-1",
    name: "Claude Opus 4.1",
    provider: "Anthropic",
    providerId: "anthropic",
    description: "复杂架构推演与深度代码审查旗舰模型",
    contextWindow: "200K",
    capabilities: ["reasoning", "code"],
  },
  {
    id: "gpt-5",
    name: "GPT-5",
    provider: "OpenAI",
    providerId: "openai",
    description: "全能通用推理与多模态工具编排模型",
    contextWindow: "400K",
    badge: "New",
    capabilities: ["reasoning", "code", "vision"],
  },
  {
    id: "gpt-5-mini",
    name: "GPT-5 Mini",
    provider: "OpenAI",
    providerId: "openai",
    description: "高性价比轻量推理，适合高频交互",
    contextWindow: "400K",
    speedHint: "极速",
    capabilities: ["fast", "code"],
  },
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    providerId: "google",
    description: "超长上下文仓库检索与多模态分析",
    contextWindow: "1M",
    capabilities: ["reasoning", "vision", "code"],
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google",
    providerId: "google",
    description: "百万级上下文高速响应模型",
    contextWindow: "1M",
    speedHint: "极速",
    capabilities: ["fast", "vision"],
  },
  {
    id: "deepseek-r1",
    name: "DeepSeek R1",
    provider: "DeepSeek",
    providerId: "deepseek",
    description: "开源强化学习深度推理与数学验证",
    contextWindow: "128K",
    badge: "开源",
    capabilities: ["reasoning", "code"],
  },
  {
    id: "deepseek-v3",
    name: "DeepSeek V3",
    provider: "DeepSeek",
    providerId: "deepseek",
    description: "高吞吐固定直答模型，低延迟输出",
    contextWindow: "128K",
    capabilities: ["fast", "code"],
    supportsReasoning: false,
  },
];

export const DEMO_CONTEXT_DATA: ContextData = {
  maxTokens: 200_000,
  modelName: "claude-sonnet-4-5",
  costLabel: "~$0.024",
  segments: [
    { id: "sys", label: "系统提示", tokens: 12_400, tone: "primary" },
    { id: "files", label: "工作区文件", tokens: 48_600, tone: "signal" },
    { id: "chat", label: "历史对话", tokens: 24_000, tone: "success" },
  ],
};

export interface RawModelCatalogResponse {
  models: {
    code: string;
    label: string;
    org: string;
    ctx: string;
    tag?: string;
    thinking: boolean;
  }[];
}

export const RAW_MODEL_CATALOG: RawModelCatalogResponse = {
  models: [
    {
      code: "claude-sonnet",
      label: "Claude Sonnet",
      org: "Anthropic",
      ctx: "200K",
      tag: "主力",
      thinking: true,
    },
    { code: "gpt-5", label: "GPT-5", org: "OpenAI", ctx: "400K", tag: "New", thinking: true },
    { code: "gemini-flash", label: "Gemini Flash", org: "Google", ctx: "1M", thinking: false },
  ],
};
