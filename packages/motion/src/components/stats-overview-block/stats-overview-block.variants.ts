import type {
  StatsMetricTone,
  StatsOverviewColumns,
  StatsOverviewVariant,
} from "./stats-overview-block.types.js";

export const STATS_GRID_CLASS: Record<StatsOverviewColumns, string> = {
  2: "grid-cols-1 @md:grid-cols-2",
  4: "grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4",
};

/**
 * bento 变体通过外层 bg-border + gap-px + overflow-hidden 形成 1px 发丝内分割线，
 * 无论 1/2/4 列都能保持无缝对齐，不产生多余外边或双倍边框。
 */
export const STATS_WRAPPER_CLASS: Record<StatsOverviewVariant, string> = {
  cards: "gap-3.5",
  bento:
    "gap-px overflow-hidden rounded-xl border border-solid border-border bg-border shadow-xs dark:border-border/80 dark:bg-border/80",
  minimal: "gap-3",
};

export const STATS_CARD_CLASS: Record<StatsOverviewVariant, string> = {
  cards:
    "rounded-xl border border-solid border-border bg-card shadow-xs transition-[border-color,box-shadow] duration-(--ui-duration-fast) hover:border-foreground/20",
  bento: "bg-card transition-colors duration-(--ui-duration-fast) hover:bg-muted/40",
  minimal:
    "rounded-xl border border-solid border-transparent bg-muted/55 transition-colors duration-(--ui-duration-fast) hover:border-border hover:bg-muted/80",
};

export const STATS_TREND_BADGE_CLASS: Record<StatsMetricTone, string> = {
  positive: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/25 bg-warning/10 text-warning",
  negative: "border-destructive/25 bg-destructive/10 text-destructive",
};

export const STATS_SPARK_TONE_CLASS: Record<StatsMetricTone, string> = {
  positive: "text-success",
  warning: "text-warning",
  negative: "text-destructive",
};

export const STATS_BAR_TONE_CLASS: Record<StatsMetricTone, string> = {
  positive: "bg-signal/85 dark:bg-signal",
  warning: "bg-warning/85 dark:bg-warning",
  negative: "bg-destructive/85 dark:bg-destructive",
};
