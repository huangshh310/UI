"use client";

import { cn } from "@matt-ui/utils";
import type { BreakdownView, NormalizedDimVal, SliceRowData } from "./breakdown-chart.model.js";
import type { BreakdownChartLabels } from "./breakdown-chart.types.js";

function BreakdownTableHead({
  sliceLabel,
  measureLabel,
  segVals,
  hiddenSegments,
  classic,
}: {
  sliceLabel: string;
  measureLabel: string;
  segVals: readonly NormalizedDimVal[];
  hiddenSegments: ReadonlySet<string>;
  classic: boolean;
}) {
  const thBase = cn(
    "py-2 font-medium text-muted-foreground whitespace-nowrap",
    classic ? "text-[11px]" : "text-[10.5px] tracking-wider uppercase",
  );
  return (
    <thead>
      <tr className="border-b border-border/70">
        <th className={cn(thBase, "pr-2 pl-4 text-left")}>{sliceLabel}</th>
        <th className={cn(thBase, "px-2 text-right")}>{measureLabel}</th>
        {segVals.map((seg) => {
          const hidden = hiddenSegments.has(seg.value);
          return (
            <th
              className={cn(thBase, "px-2 text-right last:pr-4", hidden && "line-through")}
              key={seg.value}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mr-1 inline-block size-2 rounded-[2px] align-middle",
                  hidden && "opacity-35",
                )}
                style={{ backgroundColor: seg.color }}
              />
              {seg.label}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

function TableSliceRow({
  row,
  active,
  formatValue,
  onEnter,
  onLeave,
}: {
  row: SliceRowData;
  active: boolean;
  formatValue: (value: number) => string;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <tr
      className={cn(
        "border-b border-border/55 transition-colors last:border-b-0",
        active ? "bg-muted/65" : "hover:bg-muted/35",
      )}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <td className="py-2 pr-2 pl-4 font-medium whitespace-nowrap text-card-foreground">
        {row.slice.icon ? (
          <span aria-hidden="true" className="mr-2 inline-flex align-middle">
            {row.slice.icon}
          </span>
        ) : null}
        {row.slice.label}
      </td>
      <td className="px-2 py-2 text-right font-semibold tabular-nums text-card-foreground">
        {formatValue(row.visibleTotal)}
      </td>
      {row.allSegments.map((s) => (
        <td
          className={cn(
            "px-2 py-2 text-right tabular-nums text-muted-foreground last:pr-4",
            s.hidden && "line-through",
          )}
          key={s.seg.value}
        >
          {formatValue(s.value)}
        </td>
      ))}
    </tr>
  );
}

interface BreakdownLinkedTableProps {
  sliceLabel: string;
  measureLabel: string;
  rows: readonly SliceRowData[];
  segVals: readonly NormalizedDimVal[];
  hiddenSegments: ReadonlySet<string>;
  activeSlice: string | null;
  view: BreakdownView;
  onHoverSlice: (val: string | null) => void;
}

export function BreakdownLinkedTable(p: BreakdownLinkedTableProps) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整明细列
      tabIndex={0}
      data-slot="breakdown-table"
      className="overflow-x-auto border-t border-border/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table
        aria-label={p.view.labels.tableAria(p.sliceLabel)}
        className="w-full border-collapse text-xs"
      >
        <BreakdownTableHead
          classic={p.view.surface === "classic"}
          hiddenSegments={p.hiddenSegments}
          measureLabel={p.measureLabel}
          segVals={p.segVals}
          sliceLabel={p.sliceLabel}
        />
        <tbody>
          {p.rows.map((row) => (
            <TableSliceRow
              active={p.activeSlice === row.slice.value}
              formatValue={p.view.formatValue}
              key={row.slice.value}
              onEnter={() => p.onHoverSlice(row.slice.value)}
              onLeave={() => p.onHoverSlice(null)}
              row={row}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LegendChipButton({
  seg,
  visible,
  onToggle,
}: {
  seg: NormalizedDimVal;
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      aria-pressed={visible}
      className={cn(
        "m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-1.5 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        visible
          ? "bg-transparent font-medium text-card-foreground hover:bg-muted/60"
          : "bg-muted/60 text-muted-foreground line-through hover:bg-muted",
      )}
      onClick={onToggle}
      type="button"
    >
      <span
        aria-hidden="true"
        className={cn("inline-block size-2 rounded-[2px]", !visible && "opacity-35")}
        style={{ backgroundColor: seg.color }}
      />
      <span>{seg.label}</span>
    </button>
  );
}

interface LegendFooterProps {
  segmentLabel?: string;
  segVals: readonly NormalizedDimVal[];
  hiddenSegments: ReadonlySet<string>;
  classic: boolean;
  labels: BreakdownChartLabels;
  onToggleSegment: (val: string) => void;
  onShowAll: () => void;
}

export function BreakdownLegendFooter(p: LegendFooterProps) {
  const wrapCls = cn(
    "flex flex-wrap items-center justify-between gap-2 text-xs",
    p.classic ? "px-2.5 pt-2.5 pb-1" : "border-t border-border/70 px-4 py-2.5",
  );
  if (p.segVals.length === 0) {
    return (
      <div data-slot="breakdown-legend" className={wrapCls}>
        <span className="text-muted-foreground">{p.labels.noSegmentHint}</span>
      </div>
    );
  }
  return (
    <div data-slot="breakdown-legend" className={wrapCls}>
      <div
        aria-label={p.labels.legendAria(p.segmentLabel ?? p.labels.legendFallback)}
        className="flex flex-wrap items-center gap-2"
      >
        {p.segVals.map((seg) => (
          <LegendChipButton
            key={seg.value}
            onToggle={() => p.onToggleSegment(seg.value)}
            seg={seg}
            visible={!p.hiddenSegments.has(seg.value)}
          />
        ))}
      </div>
      {p.hiddenSegments.size > 0 ? (
        <button
          className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-transparent px-1.5 py-0.5 text-xs font-medium text-card-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          onClick={p.onShowAll}
          type="button"
        >
          {p.labels.showAll}
        </button>
      ) : null}
    </div>
  );
}
