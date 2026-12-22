"use client";

/**
 * AiChatRevenueScreen 按大区拆分横向占比条子部件。
 */
import { cn } from "@matt-ui/utils";
import type {
  AiChatRevenueScreenLabels,
  RevenueRegionItem,
} from "./ai-chat-revenue-screen.types.js";
import { revenueDeltaBadgeVariants } from "./ai-chat-revenue-screen.variants.js";

interface RevenueRegionRowProps {
  region: RevenueRegionItem;
  selected: boolean;
  accountsSuffix: string;
  formatValue: (v: number) => string;
  onSelect: () => void;
}

const RevenueRegionRow = ({
  region,
  selected,
  accountsSuffix,
  formatValue,
  onSelect,
}: RevenueRegionRowProps) => {
  const pct = Math.min(100, Math.max(0, region.share));
  return (
    <button
      type="button"
      aria-label={`${region.name} ${formatValue(region.revenue)} ${pct.toFixed(1)}%`}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-xl border p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        selected ? "border-ring/50 bg-secondary" : "border-border bg-background hover:bg-accent",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{region.name}</span>
          {region.accounts !== undefined && (
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {region.accounts} {accountsSuffix}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 tabular-nums">
          <span className="text-xs font-semibold text-foreground">
            {formatValue(region.revenue)}
          </span>
          <span className="text-xs text-muted-foreground">{pct.toFixed(1)}%</span>
          <span className={revenueDeltaBadgeVariants({ trend: region.trend })}>
            {region.growth}
          </span>
        </div>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-fast)"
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
    {regions.map((region) => (
      <RevenueRegionRow
        key={region.id}
        region={region}
        selected={region.id === selectedRegionId}
        accountsSuffix={labels.regionAccountsSuffix}
        formatValue={formatValue}
        onSelect={() => onSelectRegion(region)}
      />
    ))}
  </section>
);
