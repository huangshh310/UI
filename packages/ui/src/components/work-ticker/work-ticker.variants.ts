/**
 * WorkTicker 的样式定义：单行裁切窗口、滚动轨道与状态行。
 * 动画时序常量同时服务 CSS 过渡与 JS 调度，两处必须保持一致。
 */
import { cva } from "class-variance-authority";
import type { WorkTickerLabels } from "./work-ticker.types.js";

/** WorkTicker 默认文案 */
export const DEFAULT_WORK_TICKER_LABELS: WorkTickerLabels = {
  empty: "",
};

/** 滚动轮换动画时长（毫秒）：旧行向上滑出、新行自下方滑入 */
export const WORK_TICKER_TICK_MS = 340;

/** 进行中状态的最短停留时长（毫秒），防止快速状态流闪烁抖动 */
export const WORK_TICKER_HOLD_MS = 850;

/** 固定高度裁切窗口：只露出一行，溢出隐藏（output 默认 inline，需显式 block） */
export const workTickerRootVariants = cva(
  "relative block h-6 w-full min-w-0 overflow-hidden font-sans",
);

/** 滚动轨道：入场自下方滑入，退场向上滑出；reduced-motion 时不动画 */
export const workTickerTrackVariants = cva(
  "absolute inset-x-0 bottom-0 flex flex-col transition-transform ease-(--ui-ease-out) motion-reduce:transition-none",
);

/** 单行状态内容：图标与文案对齐，超出裁切 */
export const workTickerRowVariants = cva(
  "flex h-6 min-w-0 items-center gap-1.5 text-[13px] leading-6 text-muted-foreground",
);

/** 行首图标容器 */
export const workTickerIconVariants = cva(
  "inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground/70",
);

/** 秒级走字计时文本 */
export const workTickerElapsedVariants = cva(
  "font-mono text-xs text-muted-foreground tabular-nums",
);
