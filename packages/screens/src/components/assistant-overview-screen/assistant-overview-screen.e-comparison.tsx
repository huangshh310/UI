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

const OverviewComparisonStat = ({
  item,
  formatValue,
}: {
  item: AssistantOverviewComparisonItem;
  formatValue?: (value: number) => string;
}) => {
  const delta = computeComparisonDelta(item);
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="truncate text-[11px] text-muted-foreground">{item.label}</span>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <span className="text-lg leading-tight font-semibold tracking-tight text-foreground">
          {formatOverviewNumber(item.current, formatValue)}
        </span>
        <span className={assistantOverviewDeltaBadgeVariants({ tone: delta.tone })}>
          {delta.text}
        </span>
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
  const visible = items.slice(0, 2);

  return (
    <section data-slot="assistant-overview-comparison" className={assistantOverviewCardClass}>
      <div className="flex items-center gap-1.5">
        <TrendingUp className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 text-xs font-medium text-foreground">{labels.comparisonTitle}</h2>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-3 pt-2">
        {visible.map((item) => (
          <OverviewComparisonStat key={item.id} item={item} formatValue={formatValue} />
        ))}
      </div>
    </section>
  );
};
