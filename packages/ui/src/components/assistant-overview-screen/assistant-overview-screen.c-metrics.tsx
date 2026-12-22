"use client";

import { Activity, Gauge } from "lucide-react";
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
  AssistantOverviewQuotaBreakdown,
  AssistantOverviewScreenLabels,
} from "./assistant-overview-screen.types.js";
import {
  assistantOverviewBarToneVariants,
  assistantOverviewCardClass,
  assistantOverviewQuotaFillVariants,
  assistantOverviewQuotaToneVariants,
} from "./assistant-overview-screen.variants.js";

const OverviewDayBarButton = ({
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
  const heightPct = day.count > 0 ? Math.max(14, Math.round((day.count / maxCount) * 100)) : 8;
  const intensity = resolveDayIntensity(day, maxCount);
  const countText = formatOverviewNumber(day.count, formatValue);

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={labels.activityDayDetail(day.label, countText)}
      data-slot="assistant-overview-day-bar"
      onClick={onSelect}
      className="group box-border flex h-full min-w-0 flex-1 cursor-pointer appearance-none flex-col items-center justify-end gap-1.5 border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex w-full flex-1 items-end">
        <span
          className={assistantOverviewBarToneVariants({ intensity, selected })}
          style={{ height: `${heightPct}%` }}
        />
      </span>
      <span className="truncate text-[10px] font-medium text-muted-foreground">{day.label}</span>
    </button>
  );
};

const OverviewActivityFooter = ({
  day,
  labels,
  formatValue,
}: {
  day: AssistantOverviewDayActivity;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
    <span className="font-medium text-foreground">
      {labels.activityDayDetail(day.label, formatOverviewNumber(day.count, formatValue))}
    </span>
    {day.tokens !== undefined && (
      <span className="font-mono text-muted-foreground">
        {labels.activityTokensSuffix(formatOverviewNumber(day.tokens, formatValue))}
      </span>
    )}
  </div>
);

export interface OverviewActivityCardProps {
  days: readonly AssistantOverviewDayActivity[];
  selectedDate: string;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelectDay: (day: AssistantOverviewDayActivity) => void;
}

export const OverviewActivityCard = ({
  days,
  selectedDate,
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.activityTitle}</h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {labels.activityTotalLabel(formatOverviewNumber(totalCount, formatValue))}
        </span>
      </div>
      <div className="flex h-36 items-end gap-1.5 pt-2">
        {days.map((day) => (
          <OverviewDayBarButton
            key={day.date}
            day={day}
            maxCount={maxCount}
            selected={day.date === activeDay.date}
            labels={labels}
            formatValue={formatValue}
            onSelect={() => onSelectDay(day)}
          />
        ))}
      </div>
      <OverviewActivityFooter day={activeDay} labels={labels} formatValue={formatValue} />
    </section>
  );
};

const getQuotaBadgeText = (
  level: OverviewQuotaLevel,
  labels: AssistantOverviewScreenLabels,
): string => {
  if (level === "critical") return labels.quotaCriticalBadge;
  if (level === "warning") return labels.quotaWarningBadge;
  return labels.quotaNormalBadge;
};

const OverviewQuotaBreakdownList = ({
  items,
  formatValue,
}: {
  items?: readonly AssistantOverviewQuotaBreakdown[];
  formatValue?: (value: number) => string;
}) => {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 pt-1">
      {items.map((part) => {
        const partPct = calcOverviewPercent(part.used, part.limit);
        const suffix = part.unit ? ` ${part.unit}` : "";
        return (
          <div key={part.id} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">{part.label}</span>
              <span className="font-mono text-foreground">
                {formatOverviewNumber(part.used, formatValue)} /{" "}
                {formatOverviewNumber(part.limit, formatValue)}
                {suffix}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary/75" style={{ width: `${partPct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const OverviewQuotaFooter = ({
  resetText,
  manageLabel,
  onManageQuota,
}: {
  resetText?: string;
  manageLabel: string;
  onManageQuota?: () => void;
}) => (
  <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
    <span className="text-muted-foreground">{resetText ?? ""}</span>
    {onManageQuota && (
      <button
        type="button"
        onClick={onManageQuota}
        className="box-border cursor-pointer appearance-none rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {manageLabel}
      </button>
    )}
  </div>
);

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
  usedText,
  formatValue,
}: {
  heading: string;
  percent: number;
  level: OverviewQuotaLevel;
  usedText: string;
  formatValue?: (value: number) => string;
}) => (
  <>
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-mono text-2xl font-semibold text-foreground">
        {formatOverviewNumber(percent, formatValue)}%
      </span>
      <span className="font-mono text-xs text-muted-foreground">{usedText}</span>
    </div>
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
      <progress value={percent} max={100} aria-label={heading} className="sr-only" />
      <div
        aria-hidden="true"
        className={assistantOverviewQuotaFillVariants({ level })}
        style={{ width: `${percent}%` }}
      />
    </div>
  </>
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
  const usedText = labels.quotaUsedOf(
    `${formatOverviewNumber(quota.used, formatValue)}${unitSuffix}`,
    `${formatOverviewNumber(quota.limit, formatValue)}${unitSuffix}`,
  );

  return (
    <section data-slot="assistant-overview-quota" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{heading}</h2>
        </div>
        <span className={assistantOverviewQuotaToneVariants({ level })}>
          {getQuotaBadgeText(level, labels)}
        </span>
      </div>
      <OverviewQuotaMeter
        heading={heading}
        percent={percent}
        level={level}
        usedText={usedText}
        formatValue={formatValue}
      />
      <OverviewQuotaBreakdownList items={quota.breakdown} formatValue={formatValue} />
      <OverviewQuotaFooter
        resetText={quota.resetText}
        manageLabel={labels.quotaManageAction}
        onManageQuota={onManageQuota}
      />
    </section>
  );
};
