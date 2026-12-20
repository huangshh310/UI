import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ChangeSentiment, StatCardLabels } from "./stat-card.types.js";

export const DEFAULT_STAT_CARD_LABELS: StatCardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  sparkline: "趋势迷你图",
};

export function defaultStatFormat(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${(n / 1000).toFixed(1)}k`;
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n);
}

export function defaultChangeFormat(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return "0%";
  return `${abs.toFixed(1)}%`;
}

export function evaluateChangeSentiment(change: number, lowerIsBetter: boolean): ChangeSentiment {
  if (change === 0) return "neutral";
  const good = lowerIsBetter ? change < 0 : change > 0;
  return good ? "positive" : "negative";
}

export function isSafeStatHref(href?: string): boolean {
  if (!href) return false;
  if (href.startsWith("/") || href.startsWith("#")) return true;
  try {
    const parsed = new URL(href);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
