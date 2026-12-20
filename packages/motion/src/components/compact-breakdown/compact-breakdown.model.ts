import type { CompactBreakdownItem, CompactBreakdownSurface } from "./compact-breakdown.types.js";

export interface NormalizedBreakdownItem {
  key: string;
  label: string;
  value: number;
  share: number;
  color: string;
}

export interface CompactBreakdownModel {
  total: number;
  barItems: readonly NormalizedBreakdownItem[];
  rankedItems: readonly NormalizedBreakdownItem[];
  largest: NormalizedBreakdownItem | null;
}

export const CLEAN_CB_PALETTE = [
  "var(--ui-trail-strong)",
  "color-mix(in oklab, var(--ui-trail) 76%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-trail) 50%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-trail) 28%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-foreground) 22%, var(--ui-card))",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
] as const;

export const CLASSIC_CB_PALETTE = [
  "var(--ui-trail)",
  "var(--ui-window-tools)",
  "var(--ui-window-files)",
  "color-mix(in oklab, var(--ui-foreground) 34%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-foreground) 18%, var(--ui-card))",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
] as const;

export function defaultFormatCompactNumber(value: number): string {
  return new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 }).format(Math.round(value));
}

export function buildCompactBreakdownModel(
  items: readonly CompactBreakdownItem[],
  surface: CompactBreakdownSurface,
): CompactBreakdownModel {
  const palette = surface === "classic" ? CLASSIC_CB_PALETTE : CLEAN_CB_PALETTE;
  const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);

  const barItems: NormalizedBreakdownItem[] = items.map((item, idx) => {
    const val = Math.max(0, item.value);
    const share = total > 0 ? Math.round((val / total) * 100) : 0;
    return {
      key: item.id ?? item.label,
      label: item.label,
      value: val,
      share,
      color: item.color ?? palette[idx % palette.length] ?? "var(--ui-trail)",
    };
  });

  const rankedItems = barItems
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标不含 toSorted
    .sort((a, b) => b.value - a.value);

  return {
    total,
    barItems,
    rankedItems,
    largest: rankedItems[0] ?? null,
  };
}
