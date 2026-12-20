"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion } from "motion/react";
import { computeNiceAxis, formatBreakdownNum, type SliceRowData } from "./breakdown-chart.model.js";
import type { BreakdownChartSurface } from "./breakdown-chart.types.js";

function TooltipBreakdownList({ row, unit }: { row: SliceRowData; unit: string }) {
  const visibleSegs = row.allSegments
    .filter((s) => !s.hidden && s.value > 0)
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
    .sort((a, b) => b.value - a.value);

  if (visibleSegs.length === 0) {
    return (
      <p className="m-0 mt-1.5 text-[11px] text-muted-foreground">
        共 {formatBreakdownNum(row.visibleTotal)} {unit}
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
            {formatBreakdownNum(s.value)}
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
  reduced,
}: {
  row: SliceRowData;
  placeLeft: boolean;
  unit: string;
  reduced: boolean;
}) {
  return (
    <motion.output
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "pointer-events-none absolute top-2 z-20 w-40 rounded-xl border border-border/85 bg-popover p-2.5 text-xs text-popover-foreground shadow-[var(--ui-shadow-md)]",
        placeLeft ? "right-full mr-1" : "left-full ml-1",
      )}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
      initial={reduced ? false : { opacity: 0, y: 4 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14 }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-1.5 font-semibold">
        <span className="flex min-w-0 items-center gap-1.5">
          {row.slice.icon ? <span className="shrink-0">{row.slice.icon}</span> : null}
          <span className="truncate">{row.slice.label}</span>
        </span>
        <span className="shrink-0 tabular-nums">{formatBreakdownNum(row.visibleTotal)}</span>
      </div>
      <TooltipBreakdownList row={row} unit={unit} />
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
  classic: boolean;
  reduced: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}

function BarColumnButton(p: BarColumnProps) {
  const ariaLabel = p.unit
    ? `${p.row.slice.label}：${formatBreakdownNum(p.row.visibleTotal)} ${p.unit}`
    : `${p.row.slice.label}：${formatBreakdownNum(p.row.visibleTotal)}`;

  return (
    <div className="relative flex min-w-0 flex-1 flex-col items-center">
      <button
        aria-label={ariaLabel}
        className={cn(
          "m-0 relative flex h-[11.5rem] w-full cursor-pointer appearance-none items-end justify-center border-0 bg-transparent p-0 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
          p.dimmed ? "opacity-25" : "opacity-100",
        )}
        onBlur={p.onDeactivate}
        onFocus={p.onActivate}
        onMouseEnter={p.onActivate}
        onMouseLeave={p.onDeactivate}
        type="button"
      >
        {p.active ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-7 rounded-t-md bg-muted/55"
          />
        ) : null}
        <span className="relative z-[1] flex h-full w-full items-end justify-center">
          <BarStackVisual classic={p.classic} maxTick={p.maxTick} reduced={p.reduced} row={p.row} />
        </span>
      </button>
      <div className="relative mt-2 flex h-6 items-center justify-center">
        <SliceAxisLabel active={p.active} row={p.row} />
      </div>
      <AnimatePresence>
        {p.active ? (
          <BarTooltip
            placeLeft={p.idx >= Math.ceil(p.totalCols / 2)}
            reduced={p.reduced}
            row={p.row}
            unit={p.unit}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function PlotGridLines({
  ticks,
  maxTick,
  classic,
}: {
  ticks: readonly number[];
  maxTick: number;
  classic: boolean;
}) {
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
            {formatBreakdownNum(tick)}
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
  surface,
  reduced,
  onHoverSlice,
}: {
  rows: readonly SliceRowData[];
  maxVisible: number;
  unit: string;
  activeSlice: string | null;
  surface: BreakdownChartSurface;
  reduced: boolean;
  onHoverSlice: (sliceVal: string | null) => void;
}) {
  const { maxTick, ticks } = computeNiceAxis(maxVisible);
  const classic = surface === "classic";

  return (
    <div className="relative px-4 pt-3 pb-2">
      <div className="relative pr-9">
        <PlotGridLines classic={classic} maxTick={maxTick} ticks={ticks} />
        <div className="relative z-[1] flex items-end justify-between gap-1">
          {rows.map((row, idx) => (
            <BarColumnButton
              active={activeSlice === row.slice.value}
              classic={classic}
              dimmed={activeSlice !== null && activeSlice !== row.slice.value}
              idx={idx}
              key={row.slice.value}
              maxTick={maxTick}
              onActivate={() => onHoverSlice(row.slice.value)}
              onDeactivate={() => onHoverSlice(null)}
              reduced={reduced}
              row={row}
              totalCols={rows.length}
              unit={unit}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
