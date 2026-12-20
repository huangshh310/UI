"use client";

/**
 * TurnDots：3×3 相位状态点阵指示器。
 *
 * 九个点共享同一批纯 CSS 关键帧，相位差异由「关键帧 + 时长 + 负延迟」
 * 的组合表达；多实例共存时没有任何共享时钟或 JS 定时器的开销。
 * 页面不可见（document.hidden）时通过 animation-play-state 暂停动画，
 * 尊重 prefers-reduced-motion：降级为静态帧，相位由冻结图案与语义色区分。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { TurnDotsPhase, TurnDotsProps } from "./turn-dots.types.js";
import {
  TURN_DOTS_GRID_STEP_EM,
  TURN_DOTS_PHASE_COLORS,
  TURN_DOTS_PHASE_LABELS,
  TURN_DOTS_PHASES,
  TURN_DOTS_STYLE_TEXT,
} from "./turn-dots.variants.js";

/** 页面不可见时为 true；组件据此暂停 CSS 动画，避免后台空转 */
const useDocumentHidden = (): boolean => {
  const [hidden, setHidden] = useState(() =>
    typeof document === "undefined" ? false : document.hidden,
  );
  useEffect(() => {
    const onVisibilityChange = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);
  return hidden;
};

/** 点阵的网格坐标：索引 = row*3+col */
const positionOf = (index: number): { row: number; col: number } => ({
  row: Math.floor(index / 3),
  col: index % 3,
});

/**
 * 单个圆点的内联样式：动画参数、减弱动效降级用的静态冻结帧，
 * 以及 compacting 相位指向中心的位移方向变量。
 */
const dotStyle = (phase: TurnDotsPhase, index: number, hidden: boolean): CSSProperties => {
  const config = TURN_DOTS_PHASES[phase];
  const timing = config.dots[index]!;
  const { row, col } = positionOf(index);
  const step = TURN_DOTS_GRID_STEP_EM;
  const style = {
    animationName: timing.keyframe,
    animationDuration: `${timing.duration}ms`,
    animationDelay: `${timing.delay}ms`,
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    animationPlayState: hidden ? "paused" : "running",
    // 减弱动效下关键帧整体禁用，内联的静态帧自然显现
    opacity: config.staticOpacity[index] ?? 1,
    // 指向点阵中心的方向向量，供 compacting 关键帧中的 var() 逐点求值
    "--mtd-tx": `${((1 - col) * step).toFixed(4)}em`,
    "--mtd-ty": `${((1 - row) * step).toFixed(4)}em`,
  } as CSSProperties;
  const staticTransform = config.staticTransform?.[index];
  if (staticTransform) style.transform = staticTransform;
  return style;
};

export const TurnDots = ({
  phase,
  size = 15,
  label,
  labels,
  className,
  style,
  "aria-label": ariaLabelProp,
  ...props
}: TurnDotsProps) => {
  const hidden = useDocumentHidden();
  const ariaLabel = ariaLabelProp ?? label ?? labels?.[phase] ?? TURN_DOTS_PHASE_LABELS[phase];
  const gap = size * 0.133;

  return (
    <output
      aria-label={ariaLabel}
      data-slot="turn-dots"
      data-phase={phase}
      className={cn("inline-grid shrink-0 align-middle", className)}
      style={{
        width: size,
        height: size,
        fontSize: size,
        gap,
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(3, 1fr)",
        color: TURN_DOTS_PHASE_COLORS[phase],
        ...style,
      }}
      {...props}
    >
      {/* 关键帧样式表：React 按 precedence 去重提升，多实例只保留一份 */}
      <style precedence="matt-ui-turn-dots">{TURN_DOTS_STYLE_TEXT}</style>
      {Array.from({ length: 9 }, (_, index) => (
        <span
          key={index}
          data-slot="turn-dots-dot"
          aria-hidden="true"
          className="mtd-td-dot block size-[70%] place-self-center rounded-full bg-current"
          style={dotStyle(phase, index, hidden)}
        />
      ))}
    </output>
  );
};
