/**
 * AiReasoning 视觉变体、动效参数与默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AiReasoningLabels, AiReasoningVariant } from "./ai-reasoning.types.js";

export const REASONING_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const REASONING_COLLAPSE_TRANSITION = {
  duration: 0.18,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const DEFAULT_AI_REASONING_LABELS: AiReasoningLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无推理步骤",
  thinking: "正在深度推理…",
  completed: "已完成深度推理",
  stepCount: (count) => `${count} 步`,
};

export const REASONING_SHELL_CLASS: Record<AiReasoningVariant, string> = {
  card: "rounded-2xl border border-solid border-border/85 bg-card text-card-foreground shadow-[0_10px_28px_-16px_rgba(15,23,42,0.14),0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/10 dark:shadow-[0_14px_34px_-16px_rgba(0,0,0,0.62)]",
  ghost:
    "rounded-2xl border border-solid border-border/70 bg-muted/35 text-card-foreground dark:border-white/10 dark:bg-white/[0.03]",
  inline: "rounded-xl border-0 bg-transparent text-foreground",
};
