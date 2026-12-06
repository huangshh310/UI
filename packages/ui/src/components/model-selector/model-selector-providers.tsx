"use client";

/**
 * ModelSelector 多供应商预设模型目录、单色几何供应商标识与顶部供应商筛选栏。
 */
import { cn } from "@matt-ui/utils";
import type { ModelOption, ModelProviderId } from "./model-selector.types.js";
import { MODEL_SELECTOR_FOCUS_RING } from "./model-selector.variants.js";

export const DEFAULT_MODELS: ModelOption[] = [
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

const PROVIDER_KEYWORDS: [string, ModelProviderId][] = [
  ["anthropic", "anthropic"],
  ["claude", "anthropic"],
  ["openai", "openai"],
  ["gpt", "openai"],
  ["google", "google"],
  ["gemini", "google"],
  ["deepseek", "deepseek"],
  ["xai", "xai"],
  ["grok", "xai"],
  ["mistral", "mistral"],
  ["qwen", "qwen"],
];

export const resolveProviderId = (
  model: Pick<ModelOption, "provider" | "providerId">,
): ModelProviderId => {
  if (model.providerId) return model.providerId;
  const raw = (model.provider ?? "").toLowerCase();
  for (const [kw, id] of PROVIDER_KEYWORDS) {
    if (raw.includes(kw)) return id;
  }
  return "custom";
};

const PROVIDER_PATHS: Record<string, string> = {
  anthropic: "M5.4 13L8.2 3h1.6L12.6 13h-1.7l-.6-2.3H6.7L6.1 13H5.4zm2-3.7h2.2L8.5 5.2 7.4 9.3z",
  openai:
    "M8 1.8a3.2 3.2 0 0 1 2.9 1.8 3.2 3.2 0 0 1 3.1 3.9 3.2 3.2 0 0 1-1.3 4.3 3.2 3.2 0 0 1-4.7 2.4 3.2 3.2 0 0 1-4.7-2.4A3.2 3.2 0 0 1 2 7.5a3.2 3.2 0 0 1 3.1-3.9A3.2 3.2 0 0 1 8 1.8zm0 3.7L5.8 6.8v2.4L8 10.5l2.2-1.3V6.8L8 5.5z",
  google: "M8 1.6c.4 3.4 3 6 6.4 6.4-3.4.4-6 3-6.4 6.4-.4-3.4-3-6-6.4-6.4 3.4-.4 6-3 6.4-6.4z",
  deepseek:
    "M2.4 8.6c1.4-2.8 3.6-4.2 6.2-4.2 2.4 0 4.3 1.4 5 3.6-1.4 2.4-3.6 3.6-6.2 3.6-2 0-3.7-.9-5-3zm5.8-1.9a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z",
  xai: "M3 2.5h2.2l3.1 4.4 3.2-4.4H13.6L9.4 8l4.4 5.5h-2.2l-3.3-4.3-3.4 4.3H2.8L7.2 8 3 2.5z",
  mistral: "M2.5 3h2.5v2.5H7.5V8H8.5V5.5H11V3h2.5v10H11V8.5H9.2V11H6.8V8.5H5V13H2.5V3z",
  qwen: "M8 2l5.2 3v6L8 14l-5.2-3V5L8 2zm0 2.6L5.1 6.3v3.4L8 11.4l2.9-1.7V6.3L8 4.6z",
  custom: "M4 3h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2 3v4h4V6H6z",
};

export const ProviderMark = ({
  providerId,
  className,
}: {
  providerId: ModelProviderId;
  className?: string;
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="currentColor"
    className={cn("size-3.5 shrink-0", className)}
  >
    <path d={PROVIDER_PATHS[providerId] ?? PROVIDER_PATHS.custom} />
  </svg>
);

export interface ProviderSummary {
  name: string;
  providerId: string;
  count: number;
}

export const extractProviders = (models: ModelOption[]): ProviderSummary[] => {
  const map = new Map<string, ProviderSummary>();
  for (const m of models) {
    if (!m.provider) continue;
    const prev = map.get(m.provider);
    if (prev) {
      prev.count += 1;
    } else {
      map.set(m.provider, { name: m.provider, providerId: resolveProviderId(m), count: 1 });
    }
  }
  return Array.from(map.values());
};

export const ProviderTabStrip = ({
  providers,
  activeProvider,
  onSelect,
}: {
  providers: ProviderSummary[];
  activeProvider: string;
  onSelect: (provider: string) => void;
}) => (
  <fieldset
    aria-label="按供应商筛选"
    className="m-0 flex flex-wrap items-center gap-1 border-0 border-b border-solid border-border/80 px-2 py-1.5 dark:border-white/10"
  >
    <button
      type="button"
      aria-pressed={activeProvider === "all"}
      onClick={() => onSelect("all")}
      className={cn(
        `inline-flex h-6 shrink-0 cursor-pointer items-center rounded-md border border-solid px-1.5 font-sans text-[11px] font-medium transition-colors ${MODEL_SELECTOR_FOCUS_RING}`,
        activeProvider === "all"
          ? "border-foreground/15 bg-foreground text-background"
          : "border-transparent bg-transparent text-muted-foreground hover:bg-secondary/75 hover:text-foreground",
      )}
    >
      全部
    </button>
    {providers.map((p) => {
      const active = activeProvider === p.name;
      return (
        <button
          key={p.name}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(p.name)}
          className={cn(
            `inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-solid px-1.5 font-sans text-[11px] font-medium transition-colors ${MODEL_SELECTOR_FOCUS_RING}`,
            active
              ? "border-foreground/15 bg-foreground text-background"
              : "border-transparent bg-transparent text-muted-foreground hover:bg-secondary/75 hover:text-foreground",
          )}
        >
          <ProviderMark providerId={p.providerId} className="size-3 opacity-85" />
          <span>{p.name}</span>
        </button>
      );
    })}
  </fieldset>
);
