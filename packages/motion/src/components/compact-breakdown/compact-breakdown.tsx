"use client";

import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import {
  buildCompactBreakdownModel,
  defaultFormatCompactNumber,
  type NormalizedBreakdownItem,
} from "./compact-breakdown.model.js";
import {
  BreakdownRankedList,
  BreakdownStackedBar,
  DeltaBadge,
  PeriodSwitch,
  RollingMetricNumber,
} from "./compact-breakdown.parts.js";
import type { CompactBreakdownProps, CompactBreakdownSurface } from "./compact-breakdown.types.js";
import { cbFoot, cbFrame, cbInner, cbRoot } from "./compact-breakdown.variants.js";

function stripCompactProps(raw: CompactBreakdownProps) {
  const {
    items: _i,
    title: _t,
    periods: _ps,
    period: _p,
    defaultPeriod: _dp,
    onPeriodChange: _op,
    delta: _d,
    format: _f,
    totalLabel: _tl,
    footer: _ft,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface MetricHeroProps {
  activeItem: NormalizedBreakdownItem | null;
  total: number;
  delta?: number;
  totalLabel: string;
  format: (v: number) => string;
  reduced: boolean;
}

function MetricHero({ activeItem, total, delta, totalLabel, format, reduced }: MetricHeroProps) {
  const displayValue = activeItem ? activeItem.value : total;
  const deltaText = delta !== undefined ? `，环比 ${delta >= 0 ? "+" : ""}${delta}%` : "";
  const srSummary = activeItem
    ? `${activeItem.label}：${format(activeItem.value)}，占比 ${activeItem.share}%`
    : `${totalLabel}：${format(total)}${deltaText}`;

  return (
    <div className="mt-3.5">
      <span className="sr-only">{srSummary}</span>
      <div className="flex items-center gap-2">
        <RollingMetricNumber
          className="text-2xl leading-8 font-semibold tracking-tight tabular-nums text-card-foreground group-data-[surface=classic]/cb:text-[26px]"
          format={format}
          reduced={reduced}
          value={displayValue}
        />
        {!activeItem && delta !== undefined ? <DeltaBadge delta={delta} reduced={reduced} /> : null}
      </div>
      <div
        aria-hidden="true"
        className="mt-0.5 flex h-4 items-center gap-1.5 text-xs text-muted-foreground"
      >
        {activeItem ? (
          <>
            <span
              className="inline-block size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: activeItem.color }}
            />
            <span className="truncate">
              {activeItem.label} · {activeItem.share}%
            </span>
          </>
        ) : (
          <span>{totalLabel}</span>
        )}
      </div>
    </div>
  );
}

function resolveFooter(
  rawFooter: ReactNode | null | undefined,
  largest: NormalizedBreakdownItem | null,
) {
  if (rawFooter !== undefined) return rawFooter;
  if (!largest) return null;
  return (
    <span>
      最大占比：<strong className="font-semibold text-card-foreground">{largest.label}</strong>
    </span>
  );
}

function CompactHeader({
  title,
  periods,
  currentPeriod,
  surface,
  reduced,
  onSelectPeriod,
}: {
  title: string;
  periods?: CompactBreakdownProps["periods"];
  currentPeriod: string;
  surface: CompactBreakdownSurface;
  reduced: boolean;
  onSelectPeriod: (id: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 truncate text-[15px] leading-6 font-semibold tracking-tight text-card-foreground group-data-[surface=classic]/cb:text-[13.5px]">
        {title}
      </p>
      {periods && periods.length > 0 ? (
        <PeriodSwitch
          activeId={currentPeriod}
          onSelect={onSelectPeriod}
          periods={periods}
          reduced={reduced}
          surface={surface}
        />
      ) : null}
    </div>
  );
}

function useCompactBreakdownState(raw: CompactBreakdownProps, surface: CompactBreakdownSurface) {
  const [innerPeriod, setInnerPeriod] = useState(raw.defaultPeriod ?? raw.periods?.[0]?.id ?? "");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const currentPeriod = raw.period ?? innerPeriod;
  const model = useMemo(() => buildCompactBreakdownModel(raw.items, surface), [raw.items, surface]);
  const activeItem = activeKey ? (model.barItems.find((i) => i.key === activeKey) ?? null) : null;
  const changePeriod = (next: string) => {
    if (raw.period === undefined) setInnerPeriod(next);
    raw.onPeriodChange?.(next);
  };
  return { currentPeriod, activeKey, setActiveKey, model, activeItem, changePeriod };
}

function CompactCardBody({
  raw,
  s,
  surface,
  format,
  reduced,
}: {
  raw: CompactBreakdownProps;
  s: ReturnType<typeof useCompactBreakdownState>;
  surface: CompactBreakdownSurface;
  format: (v: number) => string;
  reduced: boolean;
}) {
  return (
    <div className={cbInner}>
      <CompactHeader
        currentPeriod={s.currentPeriod}
        onSelectPeriod={s.changePeriod}
        periods={raw.periods}
        reduced={reduced}
        surface={surface}
        title={raw.title ?? "占比分布"}
      />
      <MetricHero
        activeItem={s.activeItem}
        delta={raw.delta}
        format={format}
        reduced={reduced}
        total={s.model.total}
        totalLabel={raw.totalLabel ?? "总计"}
      />
      <BreakdownStackedBar
        activeKey={s.activeKey}
        items={s.model.barItems}
        onHover={s.setActiveKey}
        reduced={reduced}
        surface={surface}
      />
      <BreakdownRankedList
        activeKey={s.activeKey}
        format={format}
        items={s.model.rankedItems}
        onHover={s.setActiveKey}
        reduced={reduced}
      />
    </div>
  );
}

export function CompactBreakdown(raw: CompactBreakdownProps) {
  const surface = raw.surface ?? "clean";
  const format = raw.format ?? defaultFormatCompactNumber;
  const reduced = Boolean(useReducedMotion());
  const s = useCompactBreakdownState(raw, surface);
  const footerContent = resolveFooter(raw.footer, s.model.largest);
  return (
    <div
      {...stripCompactProps(raw)}
      className={cn(cbRoot, raw.className)}
      data-slot="compact-breakdown"
      data-surface={surface}
    >
      <div className={cbFrame}>
        <CompactCardBody format={format} raw={raw} reduced={reduced} s={s} surface={surface} />
        {footerContent !== null ? <div className={cbFoot}>{footerContent}</div> : null}
      </div>
    </div>
  );
}
