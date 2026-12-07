"use client";

/**
 * Shimmer：面向流式推理与回复等待态的真实水平流光扫掠文字与段落占位骨架。
 * 采用单层 bg-clip-text 水平扫光避免双层叠字发虚，并通过 Web Animations API 驱动，
 * 自动响应 prefers-reduced-motion 与无动画运行环境。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useRef, type RefObject } from "react";
import type {
  ShimmerLinesProps,
  ShimmerLinesSize,
  ShimmerLinesTone,
  ShimmerProps,
} from "./shimmer.types.js";
import {
  SHIMMER_LINE_SWEEP_GRADIENT,
  SHIMMER_LINE_WIDTHS,
  SHIMMER_SPEED_MS,
  SHIMMER_SWEEP_GRADIENT,
  shimmerLineBarVariants,
  shimmerLinesContainerVariants,
  shimmerTextVariants,
} from "./shimmer.variants.js";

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
