"use client";

import { cn } from "@matt-ui/utils";
import { TrendingDown, TrendingUp } from "lucide-react";
import {
  formatAnalyticsCurrency,
  formatAnalyticsDelta,
  resolveAnalyticsDirection,
} from "./analytics-screen.a-model.js";
import type {
  AnalyticsBreakdownSegment,
  AnalyticsBreakdownTone,
  AnalyticsChannelItem,
  AnalyticsScreenLabels,
} from "./analytics-screen.types.js";
import {
  analyticsCardClass,
  analyticsChannelBtnVariants,
  analyticsDeltaBadgeVariants,
  analyticsGhostBtnClass,
  analyticsSegmentToneVariants,
} from "./analytics-screen.variants.js";

const BREAKDOWN_TONES: readonly AnalyticsBreakdownTone[] = [
  "primary",
  "success",
  "warning",
  "muted",
];

const AnalyticsChannelRowMetrics = ({
  formattedRevenue,
  shareText,
  deltaPercent,
}: {
  formattedRevenue: string;
  shareText: string;
  deltaPercent: number;
}) => {
  const direction = resolveAnalyticsDirection(deltaPercent);
  return (
    <div className="flex items-center gap-2 font-mono tabular-nums">
      <span className="text-xs font-semibold text-foreground">{formattedRevenue}</span>
      <span className="text-[11px] text-muted-foreground">{shareText}</span>
      <span className={analyticsDeltaBadgeVariants({ direction })}>
        {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
        {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
        {formatAnalyticsDelta(deltaPercent)}
      </span>
    </div>
  );
};

interface AnalyticsChannelRowProps {
  channel: AnalyticsChannelItem;
  maxRevenue: number;
  selected: boolean;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: () => void;
}

const AnalyticsChannelRow = (props: AnalyticsChannelRowProps) => {
  const formattedRevenue = formatAnalyticsCurrency(props.channel.revenue, props.formatValue);
  const shareText = `${props.channel.sharePercent.toFixed(1)}%`;
  const widthPct = Math.max(
    8,
    Math.min(100, Math.round((props.channel.revenue / props.maxRevenue) * 100)),
  );

  return (
    <button
      type="button"
      aria-pressed={props.selected}
      aria-label={props.labels.channelBarAriaLabel(props.channel.name, formattedRevenue, shareText)}
      data-slot="analytics-channel-item"
      onClick={props.onSelect}
      className={analyticsChannelBtnVariants({ selected: props.selected })}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{props.channel.name}</span>
          {props.channel.orders !== undefined && (
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {new Intl.NumberFormat().format(props.channel.orders)} {props.labels.ordersSuffix}
            </span>
          )}
        </div>
        <AnalyticsChannelRowMetrics
          formattedRevenue={formattedRevenue}
          shareText={shareText}
          deltaPercent={props.channel.deltaPercent}
        />
      </div>
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${widthPct}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none"
        />
      </div>
    </button>
  );
};

const AnalyticsChannelPanel = (props: {
  channels: readonly AnalyticsChannelItem[];
  selectedChannelId: string | null;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleChannel: (channel: AnalyticsChannelItem) => void;
  onClearChannel: () => void;
}) => {
  const maxRevenue = Math.max(1, ...props.channels.map((item) => item.revenue));
  return (
    <section data-slot="analytics-channels-panel" className={analyticsCardClass}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-[13px] font-semibold text-foreground">
            {props.labels.channelsHeading}
          </h2>
          <p className="m-0 text-[11px] text-muted-foreground">{props.labels.channelsSubtitle}</p>
        </div>
        {props.selectedChannelId && (
          <button type="button" onClick={props.onClearChannel} className={analyticsGhostBtnClass}>
            {props.labels.allChannelsAction}
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {props.channels.map((channel) => (
          <AnalyticsChannelRow
            key={channel.id}
            channel={channel}
            maxRevenue={maxRevenue}
            selected={channel.id === props.selectedChannelId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={() => props.onToggleChannel(channel)}
          />
        ))}
      </div>
    </section>
  );
};

const AnalyticsBreakdownRow = ({
  segment,
  tone,
  formatValue,
}: {
  segment: AnalyticsBreakdownSegment;
  tone: AnalyticsBreakdownTone;
  formatValue?: (val: number) => string;
}) => {
  const direction =
    segment.deltaPercent !== undefined ? resolveAnalyticsDirection(segment.deltaPercent) : null;
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 px-2.5 py-2 even:bg-secondary/35 last:border-b-0">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn("size-2 rounded-full", analyticsSegmentToneVariants({ tone }))}
        />
        <span className="text-xs font-medium text-foreground">{segment.label}</span>
      </div>
      <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums">
        <span className="font-semibold text-foreground">
          {formatAnalyticsCurrency(segment.value, formatValue)}
        </span>
        <span className="text-muted-foreground">{segment.sharePercent.toFixed(1)}%</span>
        {segment.deltaPercent !== undefined && direction && (
          <span className={analyticsDeltaBadgeVariants({ direction })}>
            {formatAnalyticsDelta(segment.deltaPercent)}
          </span>
        )}
      </div>
    </li>
  );
};

const AnalyticsBreakdownPanel = ({
  breakdown,
  labels,
  formatValue,
}: {
  breakdown: readonly AnalyticsBreakdownSegment[];
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <section data-slot="analytics-breakdown-panel" className={analyticsCardClass}>
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.breakdownHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{labels.breakdownSubtitle}</p>
    </div>
    <figure
      aria-label={labels.breakdownBarAriaLabel}
      className="m-0 flex h-2.5 w-full overflow-hidden rounded-full bg-secondary"
    >
      {breakdown.map((segment, index) => {
        const tone = segment.tone ?? BREAKDOWN_TONES[index % BREAKDOWN_TONES.length] ?? "primary";
        return (
          <div
            key={segment.id}
            style={{ width: `${Math.max(2, segment.sharePercent)}%` }}
            className={cn(
              "h-full border-r border-card last:border-r-0",
              analyticsSegmentToneVariants({ tone }),
            )}
          />
        );
      })}
    </figure>
    <ul className="m-0 flex list-none flex-col overflow-hidden rounded-lg p-0 shadow-[0_0_0_0.5px_var(--ui-border)]">
      {breakdown.map((segment, index) => (
        <AnalyticsBreakdownRow
          key={segment.id}
          segment={segment}
          tone={segment.tone ?? BREAKDOWN_TONES[index % BREAKDOWN_TONES.length] ?? "primary"}
          formatValue={formatValue}
        />
      ))}
    </ul>
  </section>
);

export interface AnalyticsChannelsBreakdownProps {
  channels: readonly AnalyticsChannelItem[];
  breakdown: readonly AnalyticsBreakdownSegment[];
  selectedChannelId: string | null;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleChannel: (channel: AnalyticsChannelItem) => void;
  onClearChannel: () => void;
}

export const AnalyticsChannelsBreakdown = (props: AnalyticsChannelsBreakdownProps) => (
  <div className="grid grid-cols-1 gap-4 @[880px]:grid-cols-2">
    <AnalyticsChannelPanel
      channels={props.channels}
      selectedChannelId={props.selectedChannelId}
      labels={props.labels}
      formatValue={props.formatValue}
      onToggleChannel={props.onToggleChannel}
      onClearChannel={props.onClearChannel}
    />
    <AnalyticsBreakdownPanel
      breakdown={props.breakdown}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </div>
);
