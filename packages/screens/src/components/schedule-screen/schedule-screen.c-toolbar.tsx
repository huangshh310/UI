"use client";

import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { useId } from "react";
import { SCHEDULE_VIEW_ORDER } from "./schedule-screen.a-model.js";
import type {
  ScheduleNavDirection,
  ScheduleScreenLabels,
  ScheduleViewMode,
} from "./schedule-screen.types.js";
import {
  scheduleOutlineButtonClass,
  scheduleToolbarSelectClass,
  scheduleViewButtonVariants,
} from "./schedule-screen.variants.js";

export interface ScheduleCalendarToolbarProps {
  periodHeading: string;
  view: ScheduleViewMode;
  searchQuery: string;
  categoryFilter: string;
  categories: readonly string[];
  labels: ScheduleScreenLabels;
  onSearchChange: (query: string) => void;
  onCategoryFilterChange: (category: string) => void;
  onSelectView: (view: ScheduleViewMode) => void;
  onNavigate: (direction: ScheduleNavDirection) => void;
}

const ScheduleSearchInput = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: ScheduleScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="box-border flex h-7 min-w-36 flex-1 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)] @[760px]:w-48 @[760px]:flex-initial">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={labels.searchPlaceholder ?? "搜索会议、地点或参会人..."}
      aria-label={labels.searchAriaLabel ?? "搜索日程"}
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
    />
    {query.length > 0 && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel ?? "清空搜索"}
        onClick={() => onChange("")}
        className="box-border inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const ScheduleViewSwitcher = ({
  view,
  labels,
  onSelectView,
}: {
  view: ScheduleViewMode;
  labels: ScheduleScreenLabels;
  onSelectView: (view: ScheduleViewMode) => void;
}) => (
  <fieldset className="m-0 flex items-center gap-0.5 rounded-md border-0 bg-secondary/60 p-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <legend className="sr-only">{labels.viewSelectorLabel}</legend>
    {SCHEDULE_VIEW_ORDER.map((mode) => (
      <button
        key={mode}
        type="button"
        aria-pressed={view === mode}
        onClick={() => onSelectView(mode)}
        className={scheduleViewButtonVariants({ active: view === mode })}
      >
        {labels.viewLabels[mode]}
      </button>
    ))}
  </fieldset>
);

const SchedulePeriodNav = ({
  periodHeading,
  labels,
  onNavigate,
}: {
  periodHeading: string;
  labels: ScheduleScreenLabels;
  onNavigate: (direction: ScheduleNavDirection) => void;
}) => {
  const navLabelId = useId();
  return (
    <nav aria-labelledby={navLabelId} className="flex items-center gap-1.5">
      <span id={navLabelId} className="sr-only">
        {labels.periodNavigationLabel}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={labels.prevPeriodLabel}
          onClick={() => onNavigate("prev")}
          className={scheduleOutlineButtonClass}
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={labels.nextPeriodLabel}
          onClick={() => onNavigate("next")}
          className={scheduleOutlineButtonClass}
        >
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <h2 className="m-0 whitespace-nowrap font-mono text-xs font-semibold text-foreground tabular-nums">
        {periodHeading}
      </h2>
    </nav>
  );
};

const ScheduleCenterControls = (p: {
  periodHeading: string;
  view: ScheduleViewMode;
  labels: ScheduleScreenLabels;
  onSelectView: (view: ScheduleViewMode) => void;
  onNavigate: (direction: ScheduleNavDirection) => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <button
      type="button"
      onClick={() => p.onNavigate("today")}
      className={scheduleOutlineButtonClass}
    >
      {p.labels.todayAction}
    </button>
    <ScheduleViewSwitcher view={p.view} labels={p.labels} onSelectView={p.onSelectView} />
    <SchedulePeriodNav
      periodHeading={p.periodHeading}
      labels={p.labels}
      onNavigate={p.onNavigate}
    />
  </div>
);

const ScheduleCategoryFilter = ({
  categoryFilter,
  categories,
  labels,
  onChange,
}: {
  categoryFilter: string;
  categories: readonly string[];
  labels: ScheduleScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="flex shrink-0 items-center gap-1.5">
    <SlidersHorizontal className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <select
      aria-label={labels.filterAriaLabel ?? "按分类筛选日程"}
      value={categoryFilter}
      onChange={(event) => onChange(event.target.value)}
      className={scheduleToolbarSelectClass}
    >
      <option value="">{labels.filterAllLabel ?? "全部分类"}</option>
      {categories.map((category) => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </select>
  </div>
);

export const ScheduleCalendarToolbar = (p: ScheduleCalendarToolbarProps) => (
  <div
    data-slot="schedule-toolbar"
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-2"
  >
    <ScheduleSearchInput query={p.searchQuery} labels={p.labels} onChange={p.onSearchChange} />
    <ScheduleCenterControls
      periodHeading={p.periodHeading}
      view={p.view}
      labels={p.labels}
      onSelectView={p.onSelectView}
      onNavigate={p.onNavigate}
    />
    <ScheduleCategoryFilter
      categoryFilter={p.categoryFilter}
      categories={p.categories}
      labels={p.labels}
      onChange={p.onCategoryFilterChange}
    />
  </div>
);
