/**
 * Waterfall 样式变体与默认文案：仅使用 --ui-* 设计 Token 静态类名与布局变量，去框线留白排布。
 */
import { cva } from "class-variance-authority";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { WaterfallLabels, WaterfallSpanTone } from "./waterfall.types.js";

export const DEFAULT_WATERFALL_LABELS: WaterfallLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用步骤",
  title: "调用追踪",
  region: "调用耗时瀑布流",
  expandAll: "全部展开",
  collapseAll: "全部折叠",
  nameColumn: "调用步骤",
  metaColumn: "指标",
  timelineColumn: "时间轴",
  noMeta: "—",
};

export const waterfallGridVariants = cva("grid items-center", {
  variants: {
    hasMeta: {
      true: "grid-cols-[minmax(116px,1.1fr)_76px_minmax(120px,1.75fr)] @lg:grid-cols-[minmax(160px,1.15fr)_88px_minmax(180px,2fr)]",
      false:
        "grid-cols-[minmax(120px,1.15fr)_minmax(140px,2fr)] @lg:grid-cols-[minmax(160px,1.15fr)_minmax(200px,2.2fr)]",
    },
  },
  defaultVariants: {
    hasMeta: false,
  },
});

export const WATERFALL_SHELL_CLASS =
  "@container flex w-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-solid border-border/85 bg-card p-3 font-sans text-card-foreground shadow-lg dark:border-white/10";

export const WATERFALL_TOOLBAR_CLASS = "flex items-center justify-between gap-2 px-2.5 pt-1 pb-2.5";

export const WATERFALL_CONTROL_BTN_CLASS =
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-solid border-border/80 bg-background px-3 font-sans text-xs font-medium text-foreground shadow-2xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/75 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/12";

export const WATERFALL_HEADER_ROW_CLASS =
  "mb-1 rounded-xl bg-muted/55 text-[11px] font-medium text-muted-foreground dark:bg-white/[0.04]";

export const WATERFALL_ROW_CLASS =
  "group rounded-lg text-xs transition-colors duration-(--ui-duration-instant) outline-none hover:bg-muted/50 focus-visible:bg-accent/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[selected]:bg-secondary";

export const WATERFALL_ROW_HEADER_CLASS =
  "flex min-w-0 items-center gap-1.5 py-2 pr-2.5 pl-[calc((var(--waterfall-level,1)-1)*14px+10px)] font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const WATERFALL_INDICATOR_CLASS =
  "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-transform duration-(--ui-duration-fast) hover:text-foreground data-[expanded]:rotate-90";

export const WATERFALL_META_CELL_CLASS =
  "truncate px-2.5 py-2 text-right font-mono text-[11px] text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const WATERFALL_BAR_CELL_CLASS =
  "relative flex h-9 items-center px-3 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const WATERFALL_TICK_CLASS =
  "pointer-events-none absolute bottom-1 left-(--waterfall-tick) -translate-x-1/2 font-mono text-[10px] leading-none text-muted-foreground whitespace-nowrap";

export const WATERFALL_MARK_CLASS =
  "pointer-events-none absolute top-0 bottom-0 left-(--waterfall-mark) z-10 flex items-start border-l border-dashed border-foreground/35 pl-1 pt-1 font-mono text-[10px] leading-none font-medium text-foreground whitespace-nowrap data-[outside]:hidden";

export const WATERFALL_TONE_BAR_CLASS: Record<WaterfallSpanTone, string> = {
  default: "bg-foreground/75",
  signal: "bg-sky-600 dark:bg-sky-400",
  success: "bg-emerald-600/90 dark:bg-emerald-400/90",
  warning: "bg-palette-amber/90 dark:bg-amber-400/90",
  destructive: "bg-rose-600/90 dark:bg-rose-400/90",
};
