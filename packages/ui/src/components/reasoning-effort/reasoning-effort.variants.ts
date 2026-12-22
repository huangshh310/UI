/**
 * ReasoningEffort 的样式映射与默认 4 档推理预算配置。
 */
import { cva } from "class-variance-authority";
import type { ReasoningEffortOption } from "./reasoning-effort.types.js";

export const REASONING_EFFORT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const DEFAULT_REASONING_OPTIONS: ReasoningEffortOption[] = [
  {
    value: "low",
    label: "快速",
    description: "日常问答与快速润色",
    latency: "~1s",
    tokenBudget: "2K",
    bars: 1,
  },
  {
    value: "medium",
    label: "均衡",
    description: "兼顾思考质量与响应速度",
    latency: "~4s",
    tokenBudget: "8K",
    badge: "默认",
    bars: 2,
  },
  {
    value: "high",
    label: "深度",
    description: "复杂代码、数学与逻辑",
    latency: "~12s",
    tokenBudget: "24K",
    bars: 3,
  },
  {
    value: "max",
    label: "极致",
    description: "长程架构推演与全面反思",
    latency: "~30s",
    tokenBudget: "64K",
    bars: 4,
  },
];

export const reasoningEffortItemVariants = cva(
  "flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-solid p-3.5 text-left font-sans transition-[background-color,border-color,color,box-shadow,transform] duration-(--ui-duration-fast) active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45",
  {
    variants: {
      active: {
        true: "border-foreground/30 bg-card text-foreground ring-1 ring-foreground/10 shadow-[0_8px_22px_-14px_rgba(15,23,42,0.2)] dark:border-white/25 dark:ring-white/12 dark:shadow-[0_10px_26px_-14px_rgba(0,0,0,0.7)]",
        false:
          "border-border/75 bg-card/65 text-muted-foreground hover:border-foreground/20 hover:bg-card hover:text-foreground dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-white/18",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);
