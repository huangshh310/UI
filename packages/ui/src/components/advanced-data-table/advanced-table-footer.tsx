"use client";

/**
 * AdvancedDataTable 分页底栏子部件。
 */
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AdvancedDataTableLabels } from "./advanced-data-table.types.js";
import { ADV_FOCUS_RING } from "./advanced-data-table.variants.js";

const PAGE_BTN = cn(
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-border bg-card text-muted-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-accent/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-40 dark:border-white/12",
  ADV_FOCUS_RING,
);

const AdvFooterSummary = ({
  start,
  end,
  totalCount,
  selectedCount,
  labels,
}: {
  start: number;
  end: number;
  totalCount: number;
  selectedCount: number;
  labels: AdvancedDataTableLabels;
}) => (
  <div className="flex items-center gap-2 tabular-nums">
    <span>{totalCount > 0 ? labels.range(start, end, totalCount) : labels.noMatches}</span>
    {selectedCount > 0 && (
      <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground dark:bg-accent">
        {labels.selectedCount(selectedCount)}
      </span>
    )}
  </div>
);

interface AdvFooterProps {
  pageIndex: number;
  pageCount: number;
  pageSize: number;
  totalCount: number;
  selectedCount: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  labels: AdvancedDataTableLabels;
}

const AdvPager = (props: AdvFooterProps) => (
  <div className="flex items-center gap-1.5">
    <span className="pr-1.5 font-mono text-xs tabular-nums">
      {props.labels.page(props.pageIndex + 1, Math.max(1, props.pageCount))}
    </span>
    <button
      type="button"
      aria-label={props.labels.previousPage}
      disabled={!props.canPrev}
      onClick={props.onPrev}
      className={PAGE_BTN}
    >
      <ChevronLeft aria-hidden="true" className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label={props.labels.nextPage}
      disabled={!props.canNext}
      onClick={props.onNext}
      className={PAGE_BTN}
    >
      <ChevronRight aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

export const AdvFooter = (props: AdvFooterProps) => {
  const start = props.totalCount === 0 ? 0 : props.pageIndex * props.pageSize + 1;
  const end = Math.min(props.totalCount, (props.pageIndex + 1) * props.pageSize);

  return (
    <div
      data-slot="advanced-table-footer"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-solid border-border/75 bg-muted/25 px-5 py-3 text-xs text-muted-foreground dark:border-white/10 dark:bg-white/[0.015]"
    >
      <AdvFooterSummary
        start={start}
        end={end}
        totalCount={props.totalCount}
        selectedCount={props.selectedCount}
        labels={props.labels}
      />
      <AdvPager {...props} />
    </div>
  );
};
