"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion } from "motion/react";
import { type BreakdownView, computeNiceAxis, type SliceRowData } from "./breakdown-chart.model.js";

function TooltipBreakdownList({
  row,
  unit,
  view,
}: {
  row: SliceRowData;
  unit: string;
  view: BreakdownView;
}) {
  const visibleSegs = row.allSegments
    .filter((s) => !s.hidden && s.value > 0)
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
    .sort((a, b) => b.value - a.value);

  if (visibleSegs.length === 0) {
    return (
      <p className="m-0 mt-1.5 text-[11px] text-muted-foreground">
        {view.labels.tooltipTotal(view.formatValue(row.visibleTotal), unit)}
      </p>
    );
  }
  return (
    <ul className="m-0 mt-1.5 flex list-none flex-col gap-1 p-0 text-[11px]">
      {visibleSegs.map((s) => (
        <li className="flex items-center justify-between gap-2" key={s.seg.value}>
          <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
            <span
              aria-hidden="true"
              className="inline-block size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: s.seg.color }}
            />
            <span className="truncate">{s.seg.label}</span>
          </span>
          <span className="font-medium tabular-nums text-popover-foreground">
            {view.formatValue(s.value)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function BarTooltip({
  row,
  placeLeft,
  unit,
  view,
}: {
  row: SliceRowData;
  placeLeft: boolean;
  unit: string;
  view: BreakdownView;
}) {
  return (
    <motion.output
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "pointer-events-none absolute top-2 z-20 w-40 rounded-xl border border-border/85 bg-popover p-2.5 text-xs text-popover-foreground shadow-[var(--ui-shadow-md)]",
        placeLeft ? "right-full mr-1" : "left-full ml-1",
      )}
      exit={view.reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
      initial={view.reduced ? false : { opacity: 0, y: 4 }}
      transition={view.reduced ? { duration: 0 } : { duration: 0.14 }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-1.5 font-semibold">
        <span className="flex min-w-0 items-center gap-1.5">
          {row.slice.icon ? <span className="shrink-0">{row.slice.icon}</span> : null}
          <span className="truncate">{row.slice.label}</span>
        </span>
        <span className="shrink-0 tabular-nums">{view.formatValue(row.visibleTotal)}</span>
      </div>
      <TooltipBreakdownList row={row} unit={unit} view={view} />
    </motion.output>
  );
}

function BarStackVisual({
  row,
  maxTick,
  classic,
  reduced,
}: {
  row: SliceRowData;
  maxTick: number;
  classic: boolean;
  reduced: boolean;
}) {
  const trans = reduced ? { duration: 0 } : { duration: 0.28, ease: "easeOut" as const };
  const totalPct = row.visibleTotal > 0 ? Math.max(2, (row.visibleTotal / maxTick) * 100) : 0;
  const visible = row.allSegments.filter((s) => !s.hidden && s.value > 0);
  if (row.allSegments.length === 0) {
    return (
      <motion.span
        animate={{ height: `${totalPct}%` }}
        className={cn("block w-3 bg-trail", !classic && "rounded-t-[5px]")}
        initial={reduced ? false : { height: 0 }}
        transition={trans}
      />
    );
  }
  return (
    <motion.span
      animate={{ height: `${totalPct}%` }}
      className={cn(
        "flex w-3 flex-col-reverse justify-start gap-[1.5px] overflow-hidden",
        !classic && "rounded-t-[5px]",
      )}
      initial={reduced ? false : { height: 0 }}
      transition={trans}
    >
      {visible.map((seg) => (
        <span
          className="block min-h-[2px] w-full"
          key={seg.seg.value}
          style={{ backgroundColor: seg.seg.color, flexBasis: 0, flexGrow: seg.value }}
        />
      ))}
    </motion.span>
  );
}

function SliceAxisLabel({ row, active }: { row: SliceRowData; active: boolean }) {
  if (row.slice.icon) {
    return active ? (
      <span className="inline-flex items-center gap-1 rounded-md border border-border/85 bg-card px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-card-foreground shadow-2xs">
        <span aria-hidden="true">{row.slice.icon}</span>
        <span>{row.slice.label}</span>
      </span>
    ) : (
      <span aria-hidden="true" className="text-muted-foreground">
        {row.slice.icon}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "max-w-full truncate text-[11px]",
        active ? "font-semibold text-card-foreground" : "text-muted-foreground",
      )}
    >
      {row.slice.label}
    </span>
  );
}

interface BarColumnProps {
  row: SliceRowData;
  idx: number;
  totalCols: number;
  maxTick: number;
  unit: string;
  active: boolean;
  dimmed: boolean;
  view: BreakdownView;
  onActivate: () => void;
  onDeactivate: () => void;
  onSelect?: () => void;
}

const BAR_BTN_BASE =
  "m-0 relative flex h-[11.5rem] w-full cursor-pointer appearance-none items-end justify-center border-0 bg-transparent p-0 transition-opacity duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

function BarColumnButton(p: BarColumnProps) {
  const ariaLabel = p.view.labels.barAria(
    p.row.slice.label,
    p.view.formatValue(p.row.visibleTotal),
    p.unit,
  );
  return (
    <div className="relative flex min-w-0 flex-1 flex-col items-center">
      <button
        aria-label={ariaLabel}
        className={cn(BAR_BTN_BASE, p.dimmed ? "opacity-25" : "opacity-100")}
        onBlur={p.onDeactivate}
        onClick={p.onSelect}
        onFocus={p.onActivate}
        onMouseEnter={p.onActivate}
        onMouseLeave={p.onDeactivate}
        type="button"
      >
        {p.active && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-7 rounded-t-md bg-muted/55"
          />
        )}
        <span className="relative z-[1] flex h-full w-full items-end justify-center">
          <BarStackVisual
            classic={p.view.surface === "classic"}
            maxTick={p.maxTick}
            reduced={p.view.reduced}
            row={p.row}
          />
        </span>
      </button>
      <div className="relative mt-2 flex h-6 items-center justify-center">
        <SliceAxisLabel active={p.active} row={p.row} />
      </div>
      <AnimatePresence>
        {p.active && (
          <BarTooltip
            placeLeft={p.idx >= Math.ceil(p.totalCols / 2)}
            row={p.row}
            unit={p.unit}
            view={p.view}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function PlotGridLines({
  ticks,
  maxTick,
  view,
}: {
  ticks: readonly number[];
  maxTick: number;
  view: BreakdownView;
}) {
  const classic = view.surface === "classic";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[11.5rem]">
      {ticks.map((tick) => (
        <div
          className="absolute inset-x-0 flex translate-y-1/2 items-center gap-2"
          key={tick}
          style={{ bottom: `${(tick / maxTick) * 100}%` }}
        >
          <span
            className={cn(
              "block min-w-0 flex-1 border-t",
              tick === 0
                ? "border-border/80"
                : classic
                  ? "border-dashed border-border/65"
                  : "border-border/45",
            )}
          />
          <span className="w-7 shrink-0 text-right text-[10.5px] leading-none tabular-nums text-muted-foreground">
            {view.formatValue(tick)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BreakdownPlot({
  rows,
  maxVisible,
  unit,
  activeSlice,
  view,
  onHoverSlice,
  onSelectRow,
}: {
  rows: readonly SliceRowData[];
  maxVisible: number;
  unit: string;
  activeSlice: string | null;
  view: BreakdownView;
  onHoverSlice: (sliceVal: string | null) => void;
  onSelectRow?: (row: SliceRowData) => void;
}) {
  const { maxTick, ticks } = computeNiceAxis(maxVisible);

  return (
    <div data-slot="breakdown-plot" className="relative px-4 pt-3 pb-2">
      <div className="relative pr-9">
        <PlotGridLines maxTick={maxTick} ticks={ticks} view={view} />
        <div className="relative z-[1] flex items-end justify-between gap-1">
          {rows.map((row, idx) => (
            <BarColumnButton
              active={activeSlice === row.slice.value}
              dimmed={activeSlice !== null && activeSlice !== row.slice.value}
              idx={idx}
              key={row.slice.value}
              maxTick={maxTick}
              onActivate={() => onHoverSlice(row.slice.value)}
              onDeactivate={() => onHoverSlice(null)}
              onSelect={onSelectRow ? () => onSelectRow(row) : undefined}
              row={row}
              totalCols={rows.length}
              unit={unit}
              view={view}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
