"use client";

/**
 * FoldersOverviewScreen 顶部标题与文件夹分区控制栏。
 */
import { ArrowUpDown, LayoutGrid, List, Plus, Search, X } from "lucide-react";
import {
  countFoldersForTab,
  FOLDERS_OVERVIEW_SORT_KEYS,
  FOLDERS_OVERVIEW_TAB_KEYS,
  formatFoldersOverviewNumber,
  getFoldersOverviewSortLabel,
  getFoldersOverviewTabLabel,
  isFoldersOverviewSortBy,
} from "./folders-overview-screen.a-model.js";
import type {
  FoldersOverviewFolderItem,
  FoldersOverviewScreenLabels,
  FoldersOverviewSortBy,
  FoldersOverviewTab,
  FoldersOverviewViewMode,
} from "./folders-overview-screen.types.js";
import {
  foldersOverviewPrimaryBtnClass,
  foldersOverviewTabVariants,
  foldersOverviewViewBtnVariants,
} from "./folders-overview-screen.variants.js";

export interface FoldersOverviewHeaderProps {
  title?: string;
  subtitle?: string;
  labels: FoldersOverviewScreenLabels;
}

export const FoldersOverviewHeader = (p: FoldersOverviewHeaderProps) => (
  <header data-slot="folders-overview-header" className="min-w-0">
    <h2 className="m-0 text-[19px] font-semibold tracking-tight text-foreground">
      {p.title ?? p.labels.defaultTitle}
    </h2>
    {p.subtitle && <p className="m-0 mt-1 text-[12.5px] text-muted-foreground">{p.subtitle}</p>}
  </header>
);

const FoldersOverviewTabsBar = (p: {
  folders: readonly FoldersOverviewFolderItem[];
  activeTab: FoldersOverviewTab;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onTabChange: (tab: FoldersOverviewTab) => void;
}) => (
  <fieldset
    data-slot="folders-overview-tabs"
    className="m-0 flex flex-wrap items-center gap-1 border-0 p-0"
  >
    <legend className="sr-only">{p.labels.tabsGroupLabel}</legend>
    {FOLDERS_OVERVIEW_TAB_KEYS.map((tab) => {
      const count = countFoldersForTab(p.folders, tab);
      const isActive = p.activeTab === tab;
      return (
        <button
          key={tab}
          type="button"
          aria-pressed={isActive}
          onClick={() => p.onTabChange(tab)}
          className={foldersOverviewTabVariants({ active: isActive })}
        >
          <span>{getFoldersOverviewTabLabel(tab, p.labels)}</span>
          <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {formatFoldersOverviewNumber(count, p.formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

const FoldersOverviewSearchInput = (p: {
  query: string;
  labels: FoldersOverviewScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="box-border flex h-8 min-w-36 flex-1 items-center gap-1.5 rounded-lg bg-card px-2.5 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)] @[720px]:max-w-52">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={p.query}
      onChange={(event) => p.onChange(event.target.value)}
      placeholder={p.labels.searchPlaceholder}
      aria-label={p.labels.searchAriaLabel}
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted-foreground"
    />
    {p.query.length > 0 && (
      <button
        type="button"
        aria-label={p.labels.clearSearchLabel}
        onClick={() => p.onChange("")}
        className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const ViewModeToggle = (p: {
  viewMode: FoldersOverviewViewMode;
  labels: FoldersOverviewScreenLabels;
  onViewModeChange: (mode: FoldersOverviewViewMode) => void;
}) => (
  <fieldset
    data-slot="folders-overview-view-mode"
    className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-card p-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <legend className="sr-only">{p.labels.viewModeGroupLabel}</legend>
    <button
      type="button"
      aria-label={p.labels.gridViewLabel}
      aria-pressed={p.viewMode === "grid"}
      onClick={() => p.onViewModeChange("grid")}
      className={foldersOverviewViewBtnVariants({ active: p.viewMode === "grid" })}
    >
      <LayoutGrid className="size-3.5" aria-hidden="true" />
    </button>
    <button
      type="button"
      aria-label={p.labels.listViewLabel}
      aria-pressed={p.viewMode === "list"}
      onClick={() => p.onViewModeChange("list")}
      className={foldersOverviewViewBtnVariants({ active: p.viewMode === "list" })}
    >
      <List className="size-3.5" aria-hidden="true" />
    </button>
  </fieldset>
);

const FoldersOverviewSortAndView = (p: {
  sortBy: FoldersOverviewSortBy;
  viewMode: FoldersOverviewViewMode;
  labels: FoldersOverviewScreenLabels;
  onSortChange: (sortBy: FoldersOverviewSortBy) => void;
  onViewModeChange: (mode: FoldersOverviewViewMode) => void;
}) => (
  <div className="flex items-center gap-1.5">
    <label className="box-border inline-flex h-8 items-center gap-1 rounded-lg bg-card px-2 text-[12px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] focus-within:shadow-[0_0_0_1px_var(--ui-ring)]">
      <ArrowUpDown className="size-3 shrink-0" aria-hidden="true" />
      <select
        aria-label={p.labels.sortAriaLabel}
        value={p.sortBy}
        onChange={(event) => {
          if (isFoldersOverviewSortBy(event.target.value)) p.onSortChange(event.target.value);
        }}
        className="box-border cursor-pointer border-0 bg-transparent text-[11.5px] font-medium text-foreground outline-none"
      >
        {FOLDERS_OVERVIEW_SORT_KEYS.map((option) => (
          <option key={option} value={option}>
            {getFoldersOverviewSortLabel(option, p.labels)}
          </option>
        ))}
      </select>
    </label>
    <ViewModeToggle viewMode={p.viewMode} labels={p.labels} onViewModeChange={p.onViewModeChange} />
  </div>
);

export interface FoldersOverviewControlsProps {
  folders: readonly FoldersOverviewFolderItem[];
  visibleCount: number;
  activeTab: FoldersOverviewTab;
  searchQuery: string;
  sortBy: FoldersOverviewSortBy;
  viewMode: FoldersOverviewViewMode;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onTabChange: (tab: FoldersOverviewTab) => void;
  onSearchChange: (query: string) => void;
  onSortChange: (sortBy: FoldersOverviewSortBy) => void;
  onViewModeChange: (mode: FoldersOverviewViewMode) => void;
  onCreateFolder?: () => void;
}

export const FoldersOverviewControls = (p: FoldersOverviewControlsProps) => (
  <div data-slot="folders-overview-controls" className="flex flex-col gap-2.5">
    <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
      <span>文件夹</span>
      <span className="font-mono font-normal tabular-nums">
        {formatFoldersOverviewNumber(p.visibleCount, p.formatValue)}
      </span>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <FoldersOverviewTabsBar
        folders={p.folders}
        activeTab={p.activeTab}
        labels={p.labels}
        formatValue={p.formatValue}
        onTabChange={p.onTabChange}
      />
      <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
        <FoldersOverviewSortAndView
          sortBy={p.sortBy}
          viewMode={p.viewMode}
          labels={p.labels}
          onSortChange={p.onSortChange}
          onViewModeChange={p.onViewModeChange}
        />
        <FoldersOverviewSearchInput
          query={p.searchQuery}
          labels={p.labels}
          onChange={p.onSearchChange}
        />
        <button
          type="button"
          data-slot="folders-overview-create"
          onClick={p.onCreateFolder}
          className={foldersOverviewPrimaryBtnClass}
        >
          <Plus className="size-3.5" aria-hidden="true" />
          <span>{p.labels.createFolderAction}</span>
        </button>
      </div>
    </div>
  </div>
);
