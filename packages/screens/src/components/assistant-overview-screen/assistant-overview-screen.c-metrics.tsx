"use client";

import { Calendar, Gauge } from "lucide-react";
import {
  calcOverviewPercent,
  formatOverviewNumber,
  resolveDayIntensity,
  resolveQuotaLevel,
  type OverviewQuotaLevel,
} from "./assistant-overview-screen.a-model.js";
import type {
  AssistantOverviewDayActivity,
  AssistantOverviewQuota,
  AssistantOverviewScreenLabels,
} from "./assistant-overview-screen.types.js";
import {
  assistantOverviewBarToneVariants,
  assistantOverviewCardClass,
  assistantOverviewQuotaFillVariants,
} from "./assistant-overview-screen.variants.js";

const HEATMAP_FILL_LEVELS: readonly (0 | 1 | 2 | 3)[] = [
  0, 1, 0, 2, 1, 0, 0, 1, 2, 1, 0, 3, 2, 1, 0, 1, 2, 3, 1, 0, 2, 1, 0, 1, 2, 2, 1, 0, 1, 3, 2, 1, 0,
  2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1, 0, 2, 3, 2, 1, 1, 2, 3,
];

const OverviewDayCell = ({
  day,
  maxCount,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  day: AssistantOverviewDayActivity;
  maxCount: number;
  selected: boolean;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => {
  const intensity = resolveDayIntensity(day, maxCount);
  const countText = formatOverviewNumber(day.count, formatValue);
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={labels.activityDayDetail(day.label, countText)}
      data-slot="assistant-overview-day-bar"
      onClick={onSelect}
      className="box-border flex cursor-pointer appearance-none items-center justify-center rounded-[2px] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <span className={assistantOverviewBarToneVariants({ intensity, selected })} />
    </button>
  );
};

export interface OverviewActivityCardProps {
  days: readonly AssistantOverviewDayActivity[];
  selectedDate: string;
  periodLabel?: string;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelectDay: (day: AssistantOverviewDayActivity) => void;
}

const OverviewHeatmapGrid = ({
  days,
  maxCount,
  activeDate,
  labels,
  formatValue,
  onSelectDay,
}: {
  days: readonly AssistantOverviewDayActivity[];
  maxCount: number;
  activeDate: string;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelectDay: (day: AssistantOverviewDayActivity) => void;
}) => {
  const fillerCount = Math.max(0, 100 - days.length);
  return (
    <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px] py-1">
      {Array.from({ length: fillerCount }, (_, index) => (
        <span
          key={`fill-${index}`}
          aria-hidden="true"
          className={assistantOverviewBarToneVariants({
            intensity: HEATMAP_FILL_LEVELS[index % HEATMAP_FILL_LEVELS.length] ?? 0,
            selected: false,
          })}
        />
      ))}
      {days.map((day) => (
        <OverviewDayCell
          key={day.date}
          day={day}
          maxCount={maxCount}
          selected={day.date === activeDate}
          labels={labels}
          formatValue={formatValue}
          onSelect={() => onSelectDay(day)}
        />
      ))}
    </div>
  );
};

export const OverviewActivityCard = ({
  days,
  selectedDate,
  periodLabel,
  labels,
  formatValue,
  onSelectDay,
}: OverviewActivityCardProps) => {
  if (days.length === 0) return null;
  const maxCount = Math.max(...days.map((day) => day.count), 1);
  const totalCount = days.reduce((sum, day) => sum + day.count, 0);
  const activeDay = days.find((day) => day.date === selectedDate) ?? days[days.length - 1]!;

  return (
    <section data-slot="assistant-overview-activity" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-medium text-foreground">{labels.activityTitle}</h2>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.activityDayDetail(
            activeDay.label,
            formatOverviewNumber(activeDay.count, formatValue),
          )}
        </span>
      </div>
      <OverviewHeatmapGrid
        days={days}
        maxCount={maxCount}
        activeDate={activeDay.date}
        labels={labels}
        formatValue={formatValue}
        onSelectDay={onSelectDay}
      />
      <div className="mt-auto flex items-center justify-between gap-2 pt-0.5 text-[11px] text-muted-foreground tabular-nums">
        <span className="truncate">
          {labels.activityTotalLabel(formatOverviewNumber(totalCount, formatValue))}
        </span>
        {periodLabel && <span className="shrink-0">{periodLabel}</span>}
      </div>
    </section>
  );
};

export interface OverviewQuotaCardProps {
  quota?: AssistantOverviewQuota;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onManageQuota?: () => void;
}

const OverviewQuotaMeter = ({
  heading,
  percent,
  level,
  usedLabel,
  limitLabel,
}: {
  heading: string;
  percent: number;
  level: OverviewQuotaLevel;
  usedLabel: string;
  limitLabel: string;
}) => (
  <div className="mt-auto flex flex-col gap-2 py-1">
    <div className="flex items-baseline gap-1 truncate tabular-nums">
      <span className="text-[17px] font-semibold tracking-tight text-foreground">{usedLabel}</span>
      <span className="truncate text-[11.5px] text-muted-foreground">/ {limitLabel}</span>
    </div>
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-secondary">
      <progress value={percent} max={100} aria-label={heading} className="sr-only" />
      <div
        aria-hidden="true"
        className={assistantOverviewQuotaFillVariants({ level })}
        style={{ width: `${percent}%` }}
      />
    </div>
  </div>
);

export const OverviewQuotaCard = ({
  quota,
  labels,
  formatValue,
  onManageQuota,
}: OverviewQuotaCardProps) => {
  if (!quota) return null;
  const percent = calcOverviewPercent(quota.used, quota.limit);
  const level = resolveQuotaLevel(percent);
  const heading = quota.label ?? labels.quotaTitle;
  const unitSuffix = quota.unit ? ` ${quota.unit}` : "";
  const usedLabel = formatOverviewNumber(quota.used, formatValue);
  const limitLabel = `${formatOverviewNumber(quota.limit, formatValue)}${unitSuffix}`;

  return (
    <section data-slot="assistant-overview-quota" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Gauge className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 truncate text-xs font-medium text-foreground">{heading}</h2>
        </div>
      </div>
      <OverviewQuotaMeter
        heading={heading}
        percent={percent}
        level={level}
        usedLabel={usedLabel}
        limitLabel={limitLabel}
      />
      <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-muted-foreground">
        <span className="truncate">{quota.resetText ?? ""}</span>
        {onManageQuota && (
          <button
            type="button"
            onClick={onManageQuota}
            className="box-border shrink-0 cursor-pointer appearance-none rounded border-0 bg-transparent p-0 text-[11px] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            {labels.quotaManageAction}
          </button>
        )}
      </div>
    </section>
  );
};
