"use client";

import { ArrowUpRight, Bookmark, TrendingDown, TrendingUp } from "lucide-react";
import {
  computeMaxPromptVolume,
  formatPromptExplorerGrowth,
  formatPromptExplorerNumber,
  resolvePromptTrendDirection,
} from "./prompt-explorer-screen.a-model.js";
import type {
  PromptExplorerItem,
  PromptExplorerScreenLabels,
  PromptExplorerTrendPoint,
} from "./prompt-explorer-screen.types.js";
import {
  promptExplorerActionBtnClass,
  promptExplorerBookmarkBtnVariants,
  promptExplorerCardClass,
  promptExplorerRowVariants,
  promptExplorerTrendBadgeVariants,
} from "./prompt-explorer-screen.variants.js";

const PromptExplorerMiniBars = ({ points }: { points: readonly PromptExplorerTrendPoint[] }) => {
  const maxVal = Math.max(1, ...points.map((point) => point.volume));
  return (
    <div aria-hidden="true" className="flex h-6 items-end gap-1">
      {points.map((point, index) => {
        const heightPct = Math.max(18, Math.round((point.volume / maxVal) * 100));
        const isLatest = index === points.length - 1;
        return (
          <span
            key={point.month}
            title={`${point.month}: ${point.volume}`}
            style={{ height: `${heightPct}%` }}
            className={isLatest ? "w-1.5 rounded-t bg-signal" : "w-1.5 rounded-t bg-signal/25"}
          />
        );
      })}
    </div>
  );
};

interface PromptExplorerRelatedRowMetricsProps {
  item: PromptExplorerItem;
  formattedVolume: string;
  bookmarked: boolean;
  labels: PromptExplorerScreenLabels;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerRelatedRowMetrics = ({
  item,
  formattedVolume,
  bookmarked,
  labels,
  onToggleBookmark,
}: PromptExplorerRelatedRowMetricsProps) => {
  const direction = resolvePromptTrendDirection(item.growthPercent);
  return (
    <div className="flex shrink-0 items-center gap-2">
      <div className="flex flex-col items-end tabular-nums">
        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {formattedVolume}
        </span>
        <span className="text-[10px] text-muted-foreground">{labels.monthlyVolumeLabel}</span>
      </div>
      <span className={promptExplorerTrendBadgeVariants({ direction })}>
        {direction === "up" && <TrendingUp className="size-3" aria-hidden="true" />}
        {direction === "down" && <TrendingDown className="size-3" aria-hidden="true" />}
        {formatPromptExplorerGrowth(item.growthPercent)}
      </span>
      <button
        type="button"
        aria-pressed={bookmarked}
        aria-label={labels.bookmarkAriaLabel(item.prompt, bookmarked)}
        data-slot="prompt-explorer-bookmark"
        onClick={() => onToggleBookmark(item)}
        className={promptExplorerBookmarkBtnVariants({ bookmarked })}
      >
        <Bookmark
          className="size-3.5"
          fill={bookmarked ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>
    </div>
  );
};

interface PromptExplorerRelatedRowBarProps {
  item: PromptExplorerItem;
  maxVolume: number;
  formattedVolume: string;
  labels: PromptExplorerScreenLabels;
  onInspect: (item: PromptExplorerItem) => void;
}

const PromptExplorerRelatedRowBar = ({
  item,
  maxVolume,
  formattedVolume,
  labels,
  onInspect,
}: PromptExplorerRelatedRowBarProps) => {
  const widthPct = Math.max(8, Math.round((item.monthlyVolume / maxVolume) * 100));
  return (
    <div className="flex items-center justify-between gap-3">
      <progress
        value={item.monthlyVolume}
        max={maxVolume}
        aria-label={labels.trendBarLabel(item.prompt, formattedVolume)}
        className="sr-only"
      />
      <div
        aria-hidden="true"
        className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-secondary"
      >
        <div style={{ width: `${widthPct}%` }} className="h-full rounded-full bg-primary" />
      </div>
      {item.monthlyTrend && item.monthlyTrend.length > 0 && (
        <PromptExplorerMiniBars points={item.monthlyTrend} />
      )}
      <button
        type="button"
        onClick={() => onInspect(item)}
        className={promptExplorerActionBtnClass}
      >
        {labels.inspectPromptAction}
        <ArrowUpRight className="size-3" aria-hidden="true" />
      </button>
    </div>
  );
};

interface PromptExplorerRelatedRowProps {
  item: PromptExplorerItem;
  maxVolume: number;
  selected: boolean;
  bookmarked: boolean;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onInspect: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerRelatedRow = (props: PromptExplorerRelatedRowProps) => {
  const { item, labels } = props;
  const formattedVolume = formatPromptExplorerNumber(item.monthlyVolume, props.formatValue);
  return (
    <li
      data-slot="prompt-explorer-related-item"
      className={promptExplorerRowVariants({ selected: props.selected })}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <button
          type="button"
          aria-label={labels.inspectPromptAriaLabel(item.prompt)}
          data-slot="prompt-explorer-inspect-btn"
          onClick={() => props.onInspect(item)}
          className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none flex-col items-start gap-1 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="text-[13px] font-medium text-foreground">{item.prompt}</span>
          <span className="flex flex-wrap items-center gap-1.5">
            {item.intent && (
              <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-foreground">
                {item.intent}
              </span>
            )}
            {item.category && (
              <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10.5px] text-muted-foreground">
                {item.category}
              </span>
            )}
          </span>
        </button>
        <PromptExplorerRelatedRowMetrics
          item={item}
          formattedVolume={formattedVolume}
          bookmarked={props.bookmarked}
          labels={labels}
          onToggleBookmark={props.onToggleBookmark}
        />
      </div>
      <PromptExplorerRelatedRowBar
        item={item}
        maxVolume={props.maxVolume}
        formattedVolume={formattedVolume}
        labels={labels}
        onInspect={props.onInspect}
      />
    </li>
  );
};

export interface PromptExplorerRelatedSectionProps {
  activeTopic: string;
  items: readonly PromptExplorerItem[];
  selectedPromptId: string;
  bookmarkedSet: ReadonlySet<string>;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onInspectPrompt: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
  onResetFilters: () => void;
}

const PromptExplorerRelatedHeader = ({
  activeTopic,
  count,
  labels,
  formatValue,
}: {
  activeTopic: string;
  count: number;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.relatedHeading}</h2>
      {activeTopic && (
        <span className="rounded-[5px] bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
          {labels.relatedActiveTopic(activeTopic)}
        </span>
      )}
    </div>
    <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
      {labels.relatedCountSummary(formatPromptExplorerNumber(count, formatValue))}
    </span>
  </div>
);

export const PromptExplorerRelatedSection = (props: PromptExplorerRelatedSectionProps) => {
  const maxVolume = computeMaxPromptVolume(props.items);
  const { labels } = props;

  return (
    <section data-slot="prompt-explorer-related-section" className={promptExplorerCardClass}>
      <PromptExplorerRelatedHeader
        activeTopic={props.activeTopic}
        count={props.items.length}
        labels={labels}
        formatValue={props.formatValue}
      />
      {props.items.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-card px-4 py-5">
          <p className="m-0 text-xs text-muted-foreground">{labels.relatedEmptyHint}</p>
          <button
            type="button"
            onClick={props.onResetFilters}
            className={promptExplorerActionBtnClass}
          >
            {labels.resetFiltersAction}
          </button>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {props.items.map((item) => (
            <PromptExplorerRelatedRow
              key={item.id}
              item={item}
              maxVolume={maxVolume}
              selected={item.id === props.selectedPromptId}
              bookmarked={props.bookmarkedSet.has(item.id)}
              labels={labels}
              formatValue={props.formatValue}
              onInspect={props.onInspectPrompt}
              onToggleBookmark={props.onToggleBookmark}
            />
          ))}
        </ul>
      )}
    </section>
  );
};
