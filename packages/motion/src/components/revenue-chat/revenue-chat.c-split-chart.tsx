import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useState } from "react";
import { formatRcDollars, RCB_DEFAULT_TONES } from "./revenue-chat.a-model.js";
import { RevenueAskPopover } from "./revenue-chat.b-ask-popover.js";
import type {
  RevenueChatFocus,
  RevenueChatLabels,
  RevenueChatSurface,
  RevenueSplitChart,
  RevenueSplitGroup,
  RevenueSplitTone,
} from "./revenue-chat.types.js";
import { rcbCardClass, rcbSplitSegmentClass } from "./revenue-chat.variants.js";

const groupTotal = (group: RevenueSplitGroup): number =>
  group.parts.reduce((sum, part) => sum + Math.max(0, part.value), 0);

function SplitBarSegments({
  group,
  total,
  tone,
}: {
  group: RevenueSplitGroup;
  total: number;
  tone: RevenueSplitTone;
}) {
  return (
    <>
      {group.parts.map((part, pIdx) => {
        const segPct = total > 0 ? Math.max(8, (part.value / total) * 100) : 100;
        return (
          <span
            key={part.name}
            style={{ height: `${segPct.toFixed(1)}%` }}
            className={cn(
              "pointer-events-none block w-full rounded-[2px]",
              rcbSplitSegmentClass(tone, pIdx),
            )}
          />
        );
      })}
    </>
  );
}

const BAR_BTN_BASE =
  "flex w-full max-w-[68px] cursor-pointer flex-col-reverse gap-[2px] overflow-hidden rounded-[8px] border-0 bg-transparent p-0 transition-shadow hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

interface SplitBarColumnProps {
  group: RevenueSplitGroup;
  idx: number;
  maxTotal: number;
  grandTotal: number;
  picked: boolean;
  reducedMotion: boolean;
  onPick: () => void;
}

function SplitBarColumn(p: SplitBarColumnProps) {
  const { group, idx, maxTotal, grandTotal, picked, reducedMotion, onPick } = p;
  const total = groupTotal(group);
  const heightPct = maxTotal > 0 ? Math.max(6, (total / maxTotal) * 100) : 6;
  const tone = group.tone ?? RCB_DEFAULT_TONES[idx % RCB_DEFAULT_TONES.length] ?? "blue";
  const sharePct = grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0;
  const barTitle = group.parts.map((pt) => `${pt.name}: ${formatRcDollars(pt.value)}`).join(" / ");

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center">
      <div className="flex h-[176px] w-full flex-col items-center justify-end">
        <span className="mb-1.5 text-xs leading-4 text-muted-foreground tabular-nums">
          {formatRcDollars(total)}
        </span>
        <motion.button
          type="button"
          title={barTitle}
          data-rcb-bar={group.name}
          data-bar-picked={picked ? "true" : undefined}
          aria-pressed={picked}
          aria-label={`${group.name}，${formatRcDollars(total)}，占比 ${sharePct}%`}
          onClick={onPick}
          initial={reducedMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: `${heightPct.toFixed(1)}%`, transformOrigin: "bottom" }}
          className={cn(
            BAR_BTN_BASE,
            picked && "ring-[1.5px] ring-signal ring-offset-2 ring-offset-card",
          )}
        >
          <SplitBarSegments group={group} total={total} tone={tone} />
        </motion.button>
      </div>
      <span className="mt-2 truncate text-xs leading-4 text-muted-foreground">{group.name}</span>
    </div>
  );
}

function buildSplitFocus(
  chart: RevenueSplitChart,
  totals: readonly number[],
  grandTotal: number,
  pickedIdx: number | null,
  turnId?: string,
): RevenueChatFocus | null {
  if (pickedIdx === null) return null;
  const group = chart.groups[pickedIdx];
  if (!group) return null;
  const total = totals[pickedIdx] ?? 0;
  const sharePct = grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0;
  return {
    chart: "split",
    from: pickedIdx,
    to: pickedIdx,
    label: group.name,
    detail: `${formatRcDollars(total)} · 占总营收 ${sharePct}%`,
    turnId,
  };
}

function SplitHeader({ chart }: { chart: RevenueSplitChart }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px] leading-5">
      <span className="text-muted-foreground">{chart.title}</span>
      {chart.total ? (
        <strong className="font-semibold text-foreground tabular-nums">{chart.total}</strong>
      ) : null}
      {chart.delta ? (
        <span className="rounded-md bg-success-soft px-1.5 py-0.5 text-xs leading-4 font-medium text-success tabular-nums">
          {chart.delta}
        </span>
      ) : null}
    </div>
  );
}

interface SplitPlotGridProps {
  chart: RevenueSplitChart;
  axisMax: number;
  grandTotal: number;
  pickedIdx: number | null;
  focus: RevenueChatFocus | null;
  anchorPct: number;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onToggle: (idx: number) => void;
  onSubmitFocus: (q: string, f: RevenueChatFocus) => void;
  onCloseFocus: () => void;
}

function SplitPlotGrid(p: SplitPlotGridProps) {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 flex h-[176px] flex-col justify-between"
      >
        <span className="border-t border-border/65" />
        <span className="border-t border-border/65" />
        <span className="border-t border-border/65" />
      </div>
      <div className="relative z-10 flex items-end gap-4 px-2">
        {p.chart.groups.map((grp, idx) => (
          <SplitBarColumn
            key={grp.name}
            group={grp}
            idx={idx}
            maxTotal={p.axisMax}
            grandTotal={p.grandTotal}
            picked={p.pickedIdx === idx}
            reducedMotion={p.reducedMotion}
            onPick={() => p.onToggle(idx)}
          />
        ))}
      </div>
      {p.focus ? (
        <RevenueAskPopover
          key={`${p.focus.label}-${p.focus.from}`}
          focus={p.focus}
          leftPct={p.anchorPct}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          onSubmit={p.onSubmitFocus}
          onClose={p.onCloseFocus}
        />
      ) : null}
    </div>
  );
}

export interface RevenueSplitChartProps {
  chart: RevenueSplitChart;
  turnId?: string;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
}

export function RevenueSplitChartCard(p: RevenueSplitChartProps) {
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const totals = p.chart.groups.map(groupTotal);
  const grandTotal = totals.reduce((s, v) => s + v, 0);
  const rawMax = totals.length > 0 ? Math.max(...totals) : 100_000;
  const axisMax = Math.max(100_000, Math.ceil(rawMax / 200_000) * 200_000);
  const focus = buildSplitFocus(p.chart, totals, grandTotal, pickedIdx, p.turnId);
  const anchorPct =
    pickedIdx !== null && p.chart.groups.length > 0
      ? ((pickedIdx + 0.5) / p.chart.groups.length) * 100
      : 50;

  return (
    <div data-rcb-chart="split" className="flex flex-col gap-1.5">
      <div className={rcbCardClass(p.surface, "px-5 pt-[18px] pb-3.5")}>
        <SplitHeader chart={p.chart} />
        <div className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-2">
          <div className="flex h-[176px] flex-col justify-between text-[11px] text-muted-foreground tabular-nums select-none">
            <span>{formatRcDollars(axisMax)}</span>
            <span>{formatRcDollars(axisMax / 2)}</span>
            <span>$0</span>
          </div>
          <SplitPlotGrid
            chart={p.chart}
            axisMax={axisMax}
            grandTotal={grandTotal}
            pickedIdx={pickedIdx}
            focus={focus}
            anchorPct={anchorPct}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
            onToggle={(idx) => setPickedIdx((prev) => (prev === idx ? null : idx))}
            onSubmitFocus={(q, f) => {
              p.onAskFocus(q, f);
              setPickedIdx(null);
            }}
            onCloseFocus={() => setPickedIdx(null)}
          />
        </div>
      </div>
      <p className="m-0 px-0.5 text-xs leading-4 text-muted-foreground">{p.labels.barHint}</p>
    </div>
  );
}
