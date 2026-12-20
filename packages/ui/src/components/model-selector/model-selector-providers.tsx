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
  anthropic:
    "M13.827 3.52h3.603L24 20h-3.603l-6.57-16.48zm-7.258 0h3.767L16.906 20h-3.674l-1.343-3.461H5.017l-1.344 3.46H0L6.57 3.522zm4.132 9.959L8.453 7.687 6.205 13.48H10.7z",
  openai:
    "M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z",
  google:
    "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z",
  deepseek:
    "M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z",
  xai: "M6.469 8.776L16.512 23h-4.464L2.005 8.776H6.47zm-.004 7.9l2.233 3.164L6.467 23H2l4.465-6.324zM22 2.582V23h-3.659V7.764L22 2.582zM22 1l-9.952 14.095-2.233-3.163L17.533 1H22z",
  mistral:
    "M3.428 3.4h3.429v3.428h3.429v3.429h3.429V6.828h3.427V3.4h3.43v13.714H24v3.429H13.714v-3.428h-3.428v-3.429h-3.43v3.428h3.43v3.429H0v-3.429h3.428V3.4zm10.286 13.715h3.428v-3.429h-3.427v3.429z",
  qwen: "M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z",
  custom: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm3 4v8h8V8H8z",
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
    viewBox="0 0 24 24"
    fill="currentColor"
    fillRule="evenodd"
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
