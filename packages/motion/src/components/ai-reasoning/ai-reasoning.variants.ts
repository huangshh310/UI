/**
 * AiReasoning 视觉变体、动效参数与默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AiReasoningLabels, AiReasoningVariant } from "./ai-reasoning.types.js";

export const REASONING_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const REASONING_EASE = [0.22, 1, 0.36, 1] as const;

export const REASONING_COLLAPSE_TRANSITION = {
  duration: 0.24,
  ease: REASONING_EASE,
};

export const REASONING_SHIMMER_GRADIENT =
  "linear-gradient(90deg, var(--ui-muted-foreground) 0%, var(--ui-muted-foreground) 30%, color-mix(in oklab, var(--ui-muted-foreground) 42%, transparent) 45%, color-mix(in oklab, var(--ui-muted-foreground) 42%, transparent) 55%, var(--ui-muted-foreground) 70%, var(--ui-muted-foreground) 100%)";

export const REASONING_SHIMMER_KEYFRAMES = [
  { backgroundPosition: "100% 0", offset: 0 },
  { backgroundPosition: "100% 0", offset: 0.18 },
  { backgroundPosition: "0% 0", offset: 0.82 },
  { backgroundPosition: "0% 0", offset: 1 },
];

export const DEFAULT_AI_REASONING_LABELS: AiReasoningLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无推理步骤",
  thinking: "正在深度推理…",
  completed: "已完成深度推理",
  streamThinking: "思考中…",
  thoughtVerb: "已思考",
  thoughtDuration: (seconds) => `${seconds} 秒`,
  streamRegionAria: "推理思考内容",
  toolsWorking: "执行工具中…",
  toolsUsedVerb: (count) => `已调用 ${count} 个工具`,
  toolsRegionAria: "工具调用记录",
  timerThinking: "思考中",
  sourcesSearching: "正在检索来源…",
  sourcesFoundVerb: (count) => `已找到 ${count} 条来源`,
  sourcesRegionAria: "检索来源列表",
  traceRegionAria: "推理轨迹列表",
  stepCount: (count) => `${count} 步`,
};

const BORDERLESS_SHELL = "w-[360px] max-w-full bg-transparent text-foreground";

export const REASONING_SHELL_CLASS: Record<AiReasoningVariant, string> = {
  card: "rounded-2xl border border-solid border-border/85 bg-card text-card-foreground shadow-sm dark:border-white/10 dark:shadow-md",
  ghost:
    "rounded-2xl border border-solid border-border/70 bg-muted/35 text-card-foreground dark:border-white/10 dark:bg-white/[0.03]",
  inline: "rounded-xl border-0 bg-transparent text-foreground",
  stream: BORDERLESS_SHELL,
  collapsible: BORDERLESS_SHELL,
  tools: BORDERLESS_SHELL,
  ticker: BORDERLESS_SHELL,
  timer: BORDERLESS_SHELL,
  sources: BORDERLESS_SHELL,
};
