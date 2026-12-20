/**
 * BillingUsageBlock 的样式定义。
 */
export const BILLING_QUOTA_PILL_CLASS = {
  warning:
    "border-amber-600/25 bg-amber-500/14 text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/16 dark:text-amber-200",
  healthy:
    "border-emerald-600/20 bg-emerald-500/12 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/16 dark:text-emerald-300",
} as const;

export const BILLING_PRICE_CLASS =
  "rounded-full border border-solid border-border/80 bg-secondary/50 px-3 py-1 font-mono text-xs font-semibold text-foreground tabular-nums dark:border-white/10 dark:bg-secondary/35";

export const BILLING_QUOTA_CARD_CLASS =
  "flex flex-col gap-2.5 rounded-2xl border border-solid border-border/80 bg-secondary/30 transition-colors hover:border-foreground/18 dark:border-white/10 dark:bg-secondary/20 dark:hover:border-white/18";
