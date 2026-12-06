/**
 * AiImageReveal 的样式映射：美术馆级画框变体、同心圆角与克制半透明磨砂控制胶囊。
 */
import type { AiImageRevealRadius, AiImageRevealVariant } from "./ai-image-reveal.types.js";

export const REVEAL_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

/** 电影级平滑缓出曲线，模拟镜头合焦与渐进显影 */
export const REVEAL_EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const REVEAL_SHELL_VARIANT: Record<AiImageRevealVariant, string> = {
  default: "group",
  framed:
    "group rounded-[22px] border border-solid border-border/90 bg-card p-2.5 shadow-[0_10px_30px_-16px_rgba(15,23,42,0.14)] dark:border-white/[0.09] dark:bg-card dark:shadow-[0_14px_34px_-16px_rgba(0,0,0,0.6)]",
  glass:
    "group rounded-[22px] border border-solid border-foreground/[0.08] bg-card/70 p-2.5 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/[0.1] dark:bg-white/[0.035] dark:shadow-[0_12px_32px_-14px_rgba(0,0,0,0.58)]",
};

export const REVEAL_STAGE_RADIUS: Record<AiImageRevealRadius, string> = {
  md: "rounded-xl",
  lg: "rounded-2xl",
  xl: "rounded-[16px]",
};

/** 成图上的通透磨砂暗色胶囊：克制不抢画面，同时在明暗摄影作品上均保持高对比度 */
export const REVEAL_MEDIA_CHIP =
  "border border-solid border-white/18 bg-neutral-950/52 text-white shadow-[0_2px_10px_-2px_rgba(0,0,0,0.28)] backdrop-blur-md";

/** 等待态画布内的柔和毛玻璃微标 */
export const REVEAL_WAIT_CHIP =
  "border border-solid border-black/[0.07] bg-white/78 text-neutral-700 shadow-[0_1px_4px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.08] dark:text-neutral-200";
