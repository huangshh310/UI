"use client";

import { Bookmark, CornerDownLeft, Flame, TrendingDown, TrendingUp } from "lucide-react";
import {
  formatPromptExplorerGrowth,
  formatPromptExplorerNumber,
  resolvePromptTrendDirection,
} from "./prompt-explorer-screen.a-model.js";
import type {
  PromptExplorerBrowseView,
  PromptExplorerItem,
  PromptExplorerScreenLabels,
} from "./prompt-explorer-screen.types.js";
import {
  promptExplorerActionBtnClass,
  promptExplorerBookmarkBtnVariants,
  promptExplorerCardClass,
  promptExplorerTabVariants,
  promptExplorerTrendBadgeVariants,
} from "./prompt-explorer-screen.variants.js";

interface PromptExplorerBoardActionsProps {
  item: PromptExplorerItem;
  bookmarked: boolean;
  labels: PromptExplorerScreenLabels;
  onFillSearch: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerBoardActions = ({
  item,
  bookmarked,
  labels,
  onFillSearch,
  onToggleBookmark,
}: PromptExplorerBoardActionsProps) => (
  <div className="flex shrink-0 items-center gap-1.5">
    <button
      type="button"
      aria-label={labels.fillSearchAriaLabel(item.prompt)}
      data-slot="prompt-explorer-fill-search"
      onClick={() => onFillSearch(item)}
      className={promptExplorerActionBtnClass}
    >
      <CornerDownLeft className="size-3" aria-hidden="true" />
      {labels.fillSearchAction}
    </button>
    <button
      type="button"
      aria-pressed={bookmarked}
      aria-label={labels.bookmarkAriaLabel(item.prompt, bookmarked)}
      data-slot="prompt-explorer-board-bookmark"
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

interface PromptExplorerBoardRowProps extends PromptExplorerBoardActionsProps {
  rank: number;
  formatValue?: (value: number) => string;
}

const PromptExplorerBoardRow = (props: PromptExplorerBoardRowProps) => {
  const { item } = props;
  const direction = resolvePromptTrendDirection(item.growthPercent);
  return (
    <li
      data-slot="prompt-explorer-board-item"
      className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-background px-3 py-2.5"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[11px] font-semibold text-muted-foreground">
          {props.rank}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-xs font-medium text-foreground">{item.prompt}</span>
          <span className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            {item.category && <span>{item.category}</span>}
            <span className="font-mono">
              {formatPromptExplorerNumber(item.monthlyVolume, props.formatValue)}
            </span>
            <span className={promptExplorerTrendBadgeVariants({ direction })}>
              {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
              {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
              {formatPromptExplorerGrowth(item.growthPercent)}
            </span>
          </span>
        </div>
      </div>
      <PromptExplorerBoardActions
        item={item}
        bookmarked={props.bookmarked}
        labels={props.labels}
        onFillSearch={props.onFillSearch}
        onToggleBookmark={props.onToggleBookmark}
      />
    </li>
  );
};

interface PromptExplorerBoardColumnProps {
  kind: "popular" | "rising";
  title: string;
  subtitle: string;
  items: readonly PromptExplorerItem[];
  bookmarkedSet: ReadonlySet<string>;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onFillSearch: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

const PromptExplorerBoardColumn = (props: PromptExplorerBoardColumnProps) => (
  <section data-slot={`prompt-explorer-${props.kind}-column`} className={promptExplorerCardClass}>
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        {props.kind === "popular" ? (
          <Flame className="size-4" aria-hidden="true" />
        ) : (
          <TrendingUp className="size-4" aria-hidden="true" />
        )}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{props.title}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{props.subtitle}</p>
      </div>
    </div>
    {props.items.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{props.labels.listEmptyHint}</p>
    ) : (
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {props.items.map((item, index) => (
          <PromptExplorerBoardRow
            key={item.id}
            item={item}
            rank={index + 1}
            bookmarked={props.bookmarkedSet.has(item.id)}
            labels={props.labels}
            formatValue={props.formatValue}
            onFillSearch={props.onFillSearch}
            onToggleBookmark={props.onToggleBookmark}
          />
        ))}
      </ol>
    )}
  </section>
);

interface PromptExplorerViewBarProps {
  browseView: PromptExplorerBrowseView;
  bookmarkedCount: number;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onChangeBrowseView: (view: PromptExplorerBrowseView) => void;
}

const PromptExplorerViewBar = ({
  browseView,
  bookmarkedCount,
  labels,
  formatValue,
  onChangeBrowseView,
}: PromptExplorerViewBarProps) => {
  const tabs: { id: PromptExplorerBrowseView; label: string }[] = [
    { id: "split", label: labels.viewSplitTab },
    { id: "popular", label: labels.viewPopularTab },
    { id: "rising", label: labels.viewRisingTab },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div
        role="tablist"
        aria-label={labels.browseTabsLabel}
        className="inline-flex items-center gap-1 rounded-xl border border-border bg-card p-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={browseView === tab.id}
            data-slot="prompt-explorer-view-tab"
            onClick={() => onChangeBrowseView(tab.id)}
            className={promptExplorerTabVariants({ active: browseView === tab.id })}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <span className="font-mono text-xs text-muted-foreground">
        {labels.bookmarkedCountSummary(formatPromptExplorerNumber(bookmarkedCount, formatValue))}
      </span>
    </div>
  );
};

export interface PromptExplorerBoardsProps {
  browseView: PromptExplorerBrowseView;
  popularPrompts: readonly PromptExplorerItem[];
  risingPrompts: readonly PromptExplorerItem[];
  bookmarkedSet: ReadonlySet<string>;
  labels: PromptExplorerScreenLabels;
  formatValue?: (value: number) => string;
  onChangeBrowseView: (view: PromptExplorerBrowseView) => void;
  onFillSearch: (item: PromptExplorerItem) => void;
  onToggleBookmark: (item: PromptExplorerItem) => void;
}

export const PromptExplorerBoards = (props: PromptExplorerBoardsProps) => {
  const showPopular = props.browseView === "split" || props.browseView === "popular";
  const showRising = props.browseView === "split" || props.browseView === "rising";
  const gridClass =
    props.browseView === "split"
      ? "grid grid-cols-1 gap-4 @[860px]:grid-cols-2"
      : "grid grid-cols-1 gap-4";

  return (
    <div data-slot="prompt-explorer-boards" className="flex flex-col gap-3">
      <PromptExplorerViewBar
        browseView={props.browseView}
        bookmarkedCount={props.bookmarkedSet.size}
        labels={props.labels}
        formatValue={props.formatValue}
        onChangeBrowseView={props.onChangeBrowseView}
      />
      <div className={gridClass}>
        {showPopular && (
          <PromptExplorerBoardColumn
            kind="popular"
            title={props.labels.popularHeading}
            subtitle={props.labels.popularSubtitle}
            items={props.popularPrompts}
            bookmarkedSet={props.bookmarkedSet}
            labels={props.labels}
            formatValue={props.formatValue}
            onFillSearch={props.onFillSearch}
            onToggleBookmark={props.onToggleBookmark}
          />
        )}
        {showRising && (
          <PromptExplorerBoardColumn
            kind="rising"
            title={props.labels.risingHeading}
            subtitle={props.labels.risingSubtitle}
            items={props.risingPrompts}
            bookmarkedSet={props.bookmarkedSet}
            labels={props.labels}
            formatValue={props.formatValue}
            onFillSearch={props.onFillSearch}
            onToggleBookmark={props.onToggleBookmark}
          />
        )}
      </div>
    </div>
  );
};
