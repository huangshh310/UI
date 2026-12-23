"use client";

/**
 * AiChatRevenueScreen 按大区拆分横向占比条子部件。
 */
import { cn } from "@matt-ui/utils";
import { Download } from "lucide-react";
import type {
  AiChatRevenueScreenLabels,
  RevenueRegionItem,
  RevenueTimeRangeOption,
} from "./ai-chat-revenue-screen.types.js";
import {
  revenueActionButtonClass,
  revenueDeltaBadgeVariants,
  revenueRangeButtonClass,
} from "./ai-chat-revenue-screen.variants.js";

export interface RevenueHeaderBarProps {
  title: string;
  subtitle?: string;
  datasetLabel?: string;
  ranges: readonly RevenueTimeRangeOption[];
  activeRange: string;
  labels: AiChatRevenueScreenLabels;
  onRangeChange: (rangeId: string) => void;
  onExport?: () => void;
}

const RevenueRangeFilter = ({
  ranges,
  activeRange,
  groupLabel,
  onRangeChange,
}: {
  ranges: readonly RevenueTimeRangeOption[];
  activeRange: string;
  groupLabel: string;
  onRangeChange: (rangeId: string) => void;
}) => (
  <fieldset className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary/80 p-0.5">
    <legend className="sr-only">{groupLabel}</legend>
    {ranges.map((item) => (
      <button
        key={item.id}
        type="button"
        aria-pressed={item.id === activeRange}
        onClick={() => onRangeChange(item.id)}
        className={revenueRangeButtonClass}
      >
        {item.label}
      </button>
    ))}
  </fieldset>
);

export const RevenueHeaderBar = (p: RevenueHeaderBarProps) => (
  <header
    data-slot="revenue-screen-header"
    className="flex h-12 shrink-0 items-center justify-between gap-3 px-5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-[13px] font-medium text-foreground">{p.title}</h2>
      {p.datasetLabel && (
        <span className="rounded-md bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
          {p.datasetLabel}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {p.ranges.length > 0 && (
        <RevenueRangeFilter
          ranges={p.ranges}
          activeRange={p.activeRange}
          groupLabel={p.labels.rangeGroup}
          onRangeChange={p.onRangeChange}
        />
      )}
      {p.onExport && (
        <button type="button" onClick={p.onExport} className={revenueActionButtonClass}>
          <Download aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>{p.labels.exportAction}</span>
        </button>
      )}
    </div>
  </header>
);

const REGION_BAR_PALETTE = [
  "bg-palette-blue",
  "bg-palette-purple",
  "bg-palette-teal",
  "bg-palette-amber",
  "bg-palette-green",
] as const;

interface RevenueRegionRowProps {
  region: RevenueRegionItem;
  index: number;
  selected: boolean;
  accountsSuffix: string;
  formatValue: (v: number) => string;
  onSelect: () => void;
}

const RevenueRegionRow = (p: RevenueRegionRowProps) => {
  const pct = Math.min(100, Math.max(0, p.region.share));
  const barTone = REGION_BAR_PALETTE[p.index % REGION_BAR_PALETTE.length];
  return (
    <button
      type="button"
      aria-label={`${p.region.name} ${p.formatValue(p.region.revenue)} ${pct.toFixed(1)}%`}
      aria-pressed={p.selected}
      onClick={p.onSelect}
      className={cn(
        "box-border flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-xl border-0 p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        p.selected
          ? "bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-signal)]"
          : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/40",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-foreground">{p.region.name}</span>
          {p.region.accounts !== undefined && (
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {p.region.accounts} {p.accountsSuffix}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 tabular-nums">
          <span className="text-[12px] font-semibold text-foreground">
            {p.formatValue(p.region.revenue)}
          </span>
          <span className="text-[11px] text-muted-foreground">{pct.toFixed(1)}%</span>
          <span className={revenueDeltaBadgeVariants({ trend: p.region.trend })}>
            {p.region.growth}
          </span>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-fast)",
            barTone,
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </button>
  );
};

interface RevenueRegionBreakdownProps {
  regions: readonly RevenueRegionItem[];
  selectedRegionId: string;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onSelectRegion: (region: RevenueRegionItem) => void;
}

export const RevenueRegionBreakdown = ({
  regions,
  selectedRegionId,
  labels,
  formatValue,
  onSelectRegion,
}: RevenueRegionBreakdownProps) => (
  <section data-slot="revenue-region-breakdown" className="flex flex-col gap-2">
    {regions.map((region, index) => (
      <RevenueRegionRow
        key={region.id}
        region={region}
        index={index}
        selected={region.id === selectedRegionId}
        accountsSuffix={labels.regionAccountsSuffix}
        formatValue={formatValue}
        onSelect={() => onSelectRegion(region)}
      />
    ))}
  </section>
);
