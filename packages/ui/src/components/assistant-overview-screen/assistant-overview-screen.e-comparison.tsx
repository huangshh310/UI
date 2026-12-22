"use client";

import { TrendingUp } from "lucide-react";
import {
  computeComparisonDelta,
  formatOverviewNumber,
} from "./assistant-overview-screen.a-model.js";
import type {
  AssistantOverviewComparisonItem,
  AssistantOverviewScreenLabels,
} from "./assistant-overview-screen.types.js";
import {
  assistantOverviewCardClass,
  assistantOverviewDeltaBadgeVariants,
} from "./assistant-overview-screen.variants.js";

const OverviewComparisonBarRow = ({
  label,
  percent,
  valueText,
  barClass,
  valueClass,
}: {
  label: string;
  percent: number;
  valueText: string;
  barClass: string;
  valueClass: string;
}) => (
  <div className="flex items-center gap-2">
    <span className="w-8 shrink-0 text-[11px] text-muted-foreground">{label}</span>
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
      <div className={`h-full rounded-full ${barClass}`} style={{ width: `${percent}%` }} />
    </div>
    <span className={`w-20 shrink-0 text-right font-mono text-xs ${valueClass}`}>{valueText}</span>
  </div>
);

const OverviewComparisonTile = ({
  item,
  labels,
  formatValue,
}: {
  item: AssistantOverviewComparisonItem;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const maxVal = Math.max(item.current, item.previous, 1);
  const delta = computeComparisonDelta(item);
  const unit = item.unit ? ` ${item.unit}` : "";

  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-background/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-semibold text-foreground">{item.label}</span>
        <span className={assistantOverviewDeltaBadgeVariants({ tone: delta.tone })}>
          {delta.text}
        </span>
      </div>
      <div className="flex flex-col gap-1.5 pt-0.5">
        <OverviewComparisonBarRow
          label={labels.currentMonthLabel}
          percent={Math.round((item.current / maxVal) * 100)}
          valueText={`${formatOverviewNumber(item.current, formatValue)}${unit}`}
          barClass="bg-primary"
          valueClass="font-medium text-foreground"
        />
        <OverviewComparisonBarRow
          label={labels.previousMonthLabel}
          percent={Math.round((item.previous / maxVal) * 100)}
          valueText={`${formatOverviewNumber(item.previous, formatValue)}${unit}`}
          barClass="bg-muted-foreground"
          valueClass="text-muted-foreground"
        />
      </div>
    </div>
  );
};

export interface OverviewComparisonCardProps {
  items: readonly AssistantOverviewComparisonItem[];
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
}

export const OverviewComparisonCard = ({
  items,
  labels,
  formatValue,
}: OverviewComparisonCardProps) => {
  if (items.length === 0) return null;

  return (
    <section data-slot="assistant-overview-comparison" className={assistantOverviewCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.comparisonTitle}</h2>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            <span>{labels.currentMonthLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-muted-foreground" aria-hidden="true" />
            <span>{labels.previousMonthLabel}</span>
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 @[640px]:grid-cols-2">
        {items.map((item) => (
          <OverviewComparisonTile
            key={item.id}
            item={item}
            labels={labels}
            formatValue={formatValue}
          />
        ))}
      </div>
    </section>
  );
};
