// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Shimmer：面向流式推理与回复等待态的真实水平流光扫掠文字与段落占位骨架。
 * 采用单层 bg-clip-text 水平扫光避免双层叠字发虚，并通过 Web Animations API 驱动，
 * 自动响应 prefers-reduced-motion 与无动画运行环境。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  type ComponentPropsWithoutRef,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
} from "react";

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
export type ShimmerAs = "span" | "p" | "div";
export type ShimmerSpeed = "slow" | "normal" | "fast";
export type ShimmerSize = "xs" | "sm" | "md";
export type ShimmerTone = "muted" | "foreground" | "signal";
export type ShimmerVariant = "default" | "pill";

export type ShimmerLinesSize = "sm" | "md" | "lg";
export type ShimmerLinesVariant = "default" | "card";
export type ShimmerLinesTone = "muted" | "subtle";

export interface ShimmerProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** 渲染的语义标签，默认 span */
  as?: ShimmerAs;
  /** 微光脉冲节奏，默认 normal */
  speed?: ShimmerSpeed;
  /** 字号尺寸，默认 xs */
  size?: ShimmerSize;
  /** 文本语义色调，默认 muted */
  tone?: ShimmerTone;
  /** 展示形态：default 内联文案、pill 发丝边框胶囊，默认 default */
  variant?: ShimmerVariant;
  /** 是否处于激活扫掠态，false 时退化为普通静态文字 */
  active?: boolean;
  children: ReactNode;
}

export interface ShimmerLinesProps extends ComponentPropsWithoutRef<"output"> {
  /** 骨架行数（1–8），默认 3 */
  lines?: number;
  /** 行高与间距密度，默认 md */
  size?: ShimmerLinesSize;
  /** 外观容器：default 无框、card 发丝圆角容器，默认 default */
  variant?: ShimmerLinesVariant;
  /** 骨架条色彩明暗层次，默认 muted */
  tone?: ShimmerLinesTone;
  /** 屏幕阅读器播报的状态文案，默认「正在生成回复…」 */
  label?: string;
}
const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 使用 Web Animations API 驱动从左到右的克制留白停顿流光扫掠 */
const useShimmerSweep = (
  ref: RefObject<HTMLSpanElement | null>,
  active: boolean,
  duration: number,
  delay = 0,
) => {
  useEffect(() => {
    const el = ref.current;
    if (!active || !el || typeof el.animate !== "function" || prefersReducedMotion()) return;
    const animation = el.animate(
      [
        { backgroundPosition: "100% 0", offset: 0 },
        { backgroundPosition: "100% 0", offset: 0.16 },
        { backgroundPosition: "0% 0", offset: 0.84 },
        { backgroundPosition: "0% 0", offset: 1 },
      ],
      { duration, delay, iterations: Infinity, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => animation.cancel();
  }, [ref, active, duration, delay]);
};

const buildShimmerStyle = (active: boolean, tone: ShimmerProps["tone"] = "muted") =>
  active
    ? {
        backgroundColor:
          tone === "foreground"
            ? "var(--ui-foreground, var(--foreground))"
            : tone === "signal"
              ? "var(--ui-signal, var(--signal))"
              : "var(--ui-muted-foreground, var(--muted-foreground))",
        backgroundImage: SHIMMER_SWEEP_GRADIENT[tone],
        backgroundSize: "240% 100%",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "100% 0",
      }
    : undefined;

export const Shimmer = ({
  as: Tag = "span",
  speed = "normal",
  size = "xs",
  tone = "muted",
  variant = "default",
  active = true,
  className,
  children,
  ...props
}: ShimmerProps) => {
  const sweepRef = useRef<HTMLSpanElement>(null);
  useShimmerSweep(sweepRef, active, SHIMMER_SPEED_MS[speed]);

  return (
    <Tag
      data-slot="shimmer"
      data-active={active ? "true" : "false"}
      data-variant={variant}
      data-tone={tone}
      className={cn(shimmerTextVariants({ size, tone, variant }), className)}
      {...props}
    >
      <span
        ref={sweepRef}
        className={cn(
          "inline-block",
          active && "bg-clip-text text-transparent motion-reduce:text-current",
        )}
        style={buildShimmerStyle(active, tone)}
      >
        {children}
      </span>
    </Tag>
  );
};

const ShimmerLineBar = ({
  index,
  size,
  tone,
}: {
  index: number;
  size: ShimmerLinesSize;
  tone: ShimmerLinesTone;
}) => {
  const barRef = useRef<HTMLSpanElement>(null);
  useShimmerSweep(barRef, true, 1900, index * 120);

  return (
    <span
      ref={barRef}
      data-slot="shimmer-line"
      aria-hidden="true"
      className={cn(
        shimmerLineBarVariants({ size, tone }),
        SHIMMER_LINE_WIDTHS[index % SHIMMER_LINE_WIDTHS.length],
      )}
      style={{
        backgroundImage: SHIMMER_LINE_SWEEP_GRADIENT,
        backgroundSize: "240% 100%",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "150% 0",
      }}
    />
  );
};

export const ShimmerLines = ({
  lines = 3,
  size = "md",
  variant = "default",
  tone = "muted",
  label = "正在生成回复…",
  className,
  ...props
}: ShimmerLinesProps) => {
  const safeCount = Math.max(1, Math.min(8, lines));
  return (
    <output
      aria-busy="true"
      aria-label={label}
      data-slot="shimmer-lines"
      data-variant={variant}
      className={cn(shimmerLinesContainerVariants({ size, variant }), className)}
      {...props}
    >
      {Array.from({ length: safeCount }, (_, idx) => (
        <ShimmerLineBar key={idx} index={idx} size={size} tone={tone} />
      ))}
    </output>
  );
};
