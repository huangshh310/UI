/**
 * Shimmer 的样式定义：微光流光扫掠时长、色调映射、流式段落骨架尺寸与利落容器表面。
 */
import { cva } from "class-variance-authority";
import type { ShimmerSpeed, ShimmerTone } from "./shimmer.types.js";

/** 扫光动画时长（毫秒），供 Web Animations API 直接驱动 */
export const SHIMMER_SPEED_MS: Record<ShimmerSpeed, number> = {
  slow: 3000,
  normal: 2250,
  fast: 1400,
};

/** 单层光学扫光渐变：柔和宽羽化高光带，避免字符发虚；同时兼容 --ui-* 与消费方标准 --* 变量 */
export const SHIMMER_SWEEP_GRADIENT: Record<ShimmerTone, string> = {
  muted:
    "linear-gradient(100deg, var(--ui-muted-foreground, var(--muted-foreground)) 30%, var(--ui-foreground, var(--foreground)) 50%, var(--ui-muted-foreground, var(--muted-foreground)) 70%)",
  foreground:
    "linear-gradient(100deg, var(--ui-foreground, var(--foreground)) 30%, color-mix(in oklab, var(--ui-foreground, var(--foreground)) 32%, var(--ui-background, var(--background))) 50%, var(--ui-foreground, var(--foreground)) 70%)",
  signal:
    "linear-gradient(100deg, var(--ui-signal, var(--signal)) 28%, var(--ui-foreground, var(--foreground)) 50%, var(--ui-signal, var(--signal)) 72%)",
};

/** 段落骨架条水平流光渐变 */
export const SHIMMER_LINE_SWEEP_GRADIENT =
  "linear-gradient(108deg, transparent 22%, color-mix(in oklab, var(--ui-background, var(--background)) 78%, transparent) 50%, transparent 78%)";

export const SHIMMER_LINE_WIDTHS = ["w-[90%]", "w-[76%]", "w-[62%]", "w-[82%]", "w-[48%]"] as const;

export const shimmerTextVariants = cva(
  "relative inline-flex items-center font-sans font-medium tracking-[-0.005em]",
  {
    variants: {
      size: {
        xs: "text-xs leading-5",
        sm: "text-[13.5px] leading-5",
        md: "text-base leading-6",
      },
      tone: {
        muted: "text-muted-foreground",
        foreground: "text-foreground",
        signal: "text-signal",
      },
      variant: {
        default: "",
        pill: "rounded-full border border-solid border-border/80 bg-card/95 px-3.5 py-1.5 shadow-[0_4px_14px_-8px_rgba(15,23,42,0.16)] backdrop-blur-md dark:border-white/12 dark:bg-white/[0.04]",
      },
    },
    defaultVariants: {
      size: "xs",
      tone: "muted",
      variant: "default",
    },
  },
);

export const shimmerLinesContainerVariants = cva("flex w-full flex-col", {
  variants: {
    size: {
      sm: "gap-2",
      md: "gap-2.5",
      lg: "gap-3",
    },
    variant: {
      default: "py-1",
      card: "rounded-2xl border border-solid border-border/85 bg-card p-5 shadow-[0_8px_24px_-14px_rgba(15,23,42,0.14)] dark:border-white/10",
    },
  },
  defaultVariants: {
    size: "md",
    variant: "default",
  },
});

export const shimmerLineBarVariants = cva("block rounded-full", {
  variants: {
    size: {
      sm: "h-2.5",
      md: "h-3",
      lg: "h-3.5",
    },
    tone: {
      muted: "bg-secondary dark:bg-white/10",
      subtle: "bg-muted dark:bg-white/6",
    },
  },
  defaultVariants: {
    size: "md",
    tone: "muted",
  },
});
