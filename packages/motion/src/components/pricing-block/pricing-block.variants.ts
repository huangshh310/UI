/**
 * PricingBlock 的静态样式查找表与默认文案（不依赖 cva）。组件不内置任何套餐数据。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { PricingBlockLabels, PricingBlockVariant } from "./pricing-block.types.js";

export const DEFAULT_PRICING_BLOCK_LABELS: PricingBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可选套餐",
  monthly: "按月计费",
  yearly: "按年计费",
  recommended: "最受欢迎",
  period: "/月",
  freeNote: "永久免费使用",
  monthlyNote: "按月灵活订阅，随时取消",
  yearlyNote: "按年一次结算，随时可调整方案",
};

export const TIER_CARD_BASE =
  "relative flex flex-col rounded-[24px] border border-solid transition-[border-color,box-shadow,transform] duration-(--ui-duration-fast)";

export const TIER_CARD_STANDARD: Record<PricingBlockVariant, string> = {
  default:
    "border-border/80 bg-card text-card-foreground shadow-xs hover:border-foreground/20 hover:shadow-sm dark:border-white/10 dark:hover:border-white/20",
  spotlight:
    "border-border/80 bg-card text-card-foreground shadow-xs hover:border-foreground/20 dark:border-white/10 dark:hover:border-white/20",
  minimal:
    "border-border/75 bg-secondary/25 text-foreground shadow-none hover:border-foreground/20 dark:border-white/10 dark:bg-white/[0.02]",
};

export const TIER_CARD_FEATURED: Record<PricingBlockVariant, string> = {
  default:
    "border-primary bg-primary text-primary-foreground shadow-lg ring-1 ring-primary/15 dark:shadow-[0_18px_40px_rgba(0,0,0,0.45)]",
  spotlight:
    "border-signal/60 bg-card text-card-foreground shadow-md ring-1 ring-signal/20 dark:border-signal/55 dark:ring-signal/25",
  minimal:
    "border-foreground/30 bg-card text-card-foreground shadow-sm dark:border-white/22 dark:bg-card",
};

export const TIER_CTA_BASE =
  "inline-flex h-10.5 w-full cursor-pointer items-center justify-center rounded-full border border-solid font-sans text-sm font-medium transition-[background-color,border-color,transform,opacity] duration-(--ui-duration-fast) active:scale-[0.98] motion-reduce:active:scale-100 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

export const TIER_CTA_FEATURED: Record<PricingBlockVariant, string> = {
  default: "border-transparent bg-primary-foreground text-primary hover:opacity-92",
  spotlight:
    "border-transparent bg-signal text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] hover:bg-signal/92",
  minimal: "border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
};

export const TIER_CTA_STANDARD =
  "border-border/80 bg-secondary/75 text-foreground hover:border-foreground/20 hover:bg-accent dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.11]";

export const TIER_BADGE_STYLE: Record<PricingBlockVariant, string> = {
  default: "bg-black/22 text-primary-foreground",
  spotlight: "bg-signal/12 text-info dark:bg-signal/22",
  minimal: "bg-secondary text-foreground",
};
