/**
 * IntroLoader 的样式映射（纯类型化 Tailwind 查表，不引入 cva）。
 */
import type {
  IntroLoaderLabels,
  IntroLoaderTone,
  IntroLoaderVariant,
} from "./intro-loader.types.js";

export const INTRO_SURFACE_VARIANT: Record<IntroLoaderVariant, string> = {
  default: "bg-background/96 backdrop-blur-md dark:bg-card/94",
  minimal: "bg-background/98 dark:bg-background/96",
  spotlight: "bg-card/96 backdrop-blur-lg dark:bg-card/95",
};

export const INTRO_INLINE_CLASS =
  "min-h-64 w-full rounded-[20px] border border-solid border-border/80 py-10 shadow-[0_14px_40px_-12px_rgba(0,0,0,0.10),0_2px_8px_-2px_rgba(0,0,0,0.04)] dark:border-white/10 dark:shadow-[0_20px_54px_-12px_rgba(0,0,0,0.72)]";

export const INTRO_PROGRESS_FILL: Record<IntroLoaderTone, string> = {
  neutral: "bg-foreground",
  signal: "bg-signal",
};

export const INTRO_SKIP_BUTTON_CLASS =
  "absolute right-4 bottom-4 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/85 bg-background/90 px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground shadow-xs outline-none transition-[border-color,color,background-color] duration-(--ui-duration-fast) hover:border-foreground/25 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/12 dark:bg-white/6 dark:hover:border-white/25";

/** 组件内部生成的默认文案 */
export const DEFAULT_INTRO_LOADER_LABELS: IntroLoaderLabels = {
  skip: "跳过 · ESC",
  loading: "页面加载中",
  progress: (current, total) => `正在加载（${current}/${total}）`,
};
