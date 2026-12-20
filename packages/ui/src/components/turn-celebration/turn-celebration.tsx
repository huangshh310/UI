"use client";

/**
 * TurnCelebration：一次性回合庆祝编排组件。
 *
 * 设计灵感来自 monocode（MIT License）的 PlanStepsBurst/OrchestratorConstellation，
 * 按 matt-ui 约定重写：庆祝语义收敛为「已完成步骤清单」的组件契约，
 * 全部动画为纯 CSS 关键帧驱动（零 rAF、零 JS 粒子循环），视觉参数自行设计。
 *
 * 一次性语义：只有完成于 4 秒新鲜度窗口内的回合才播放，
 * 播放记录按 turnId 跨挂载记忆，重挂载（标签页切换、会话窗口重排）不重播。
 * 步骤状态始终由文本承载，动画层装饰性 aria-hidden；
 * prefers-reduced-motion 下跳过全部庆祝动画，步骤直接呈现完成态。
 */
import { cn } from "@matt-ui/utils";
import { useSyncExternalStore } from "react";
import { ConstellationView } from "./constellation-view.js";
import { StepsView } from "./steps-view.js";
import type { TurnCelebrationProps } from "./turn-celebration.types.js";
import { constellationPlayMs, stepsPlayMs } from "./turn-celebration-choreography.js";
import {
  TURN_CELEBRATION_STYLE_TEXT,
  turnCelebrationRootVariants,
} from "./turn-celebration.variants.js";
import { useTurnCelebration } from "./use-turn-celebration.js";

/** 减弱动效偏好：SSR 与水合期保守视为不减弱，客户端订阅媒体查询变化 */
const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const readReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 挂载期判断媒体能力是否可用（SSR/jsdom 缺 matchMedia 时保守降级订阅为空操作） */
const canMatchMedia = (): boolean =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";

/** 订阅 prefers-reduced-motion 的响应式 hook；环境不支持时视为 false */
const useReducedMotion = (): boolean =>
  useSyncExternalStore(
    canMatchMedia() ? subscribeReducedMotion : () => () => {},
    canMatchMedia() ? readReducedMotion : () => false,
    () => false,
  );

const DEFAULT_TURN_CELEBRATION_LABELS = {
  stepsList: "已完成步骤",
} as const;

export const TurnCelebration = ({
  turnId,
  completedAt,
  steps,
  variant = "steps",
  durationMs,
  labels,
  className,
  ...props
}: TurnCelebrationProps) => {
  const reducedMotion = useReducedMotion();
  // 播放窗口缺省按步骤数与变体编排节奏推导，保证所有错峰动画播完再收口
  const playMs =
    durationMs ??
    (variant === "constellation" ? constellationPlayMs(steps.length) : stepsPlayMs(steps.length));
  const { shouldPlay } = useTurnCelebration({ turnId, completedAt, durationMs: playMs });
  // 减弱动效：跳过全部庆祝动画，步骤直接呈现完成态（静态帧与动画收尾完全一致）
  const playing = shouldPlay && !reducedMotion;
  const seed = `turn-celebration:${turnId}`;
  const listLabel = labels?.stepsList ?? DEFAULT_TURN_CELEBRATION_LABELS.stepsList;

  return (
    <div
      data-slot="turn-celebration"
      data-variant={variant}
      data-playing={playing ? "true" : "false"}
      className={cn(turnCelebrationRootVariants({ variant }), className)}
      {...props}
    >
      {/* 关键帧样式表：React 按 precedence 去重提升，多实例只保留一份 */}
      <style precedence="matt-ui-turn-celebration">{TURN_CELEBRATION_STYLE_TEXT}</style>
      {variant === "constellation" ? (
        <ConstellationView steps={steps} playing={playing} seed={seed} listLabel={listLabel} />
      ) : (
        <StepsView steps={steps} playing={playing} seed={seed} listLabel={listLabel} />
      )}
    </div>
  );
};
