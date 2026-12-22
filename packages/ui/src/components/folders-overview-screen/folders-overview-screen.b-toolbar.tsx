"use client";

import { ArrowUpDown, FolderPlus, LayoutGrid, List, Search, X } from "lucide-react";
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
  visibleCount: number;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onCreateFolder?: () => void;
}

export const FoldersOverviewHeader = (p: FoldersOverviewHeaderProps) => (
  <header
    data-slot="folders-overview-header"
    className="flex flex-wrap items-start justify-between gap-3"
  >
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-lg font-semibold text-foreground">
          {p.title ?? p.labels.defaultTitle}
        </h2>
        <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground">
          {p.labels.folderCountSummary(formatFoldersOverviewNumber(p.visibleCount, p.formatValue))}
        </span>
      </div>
      {p.subtitle && <p className="m-0 mt-1 text-xs text-muted-foreground">{p.subtitle}</p>}
    </div>
    <button
      type="button"
      data-slot="folders-overview-create"
      onClick={p.onCreateFolder}
      className={foldersOverviewPrimaryBtnClass}
    >
      <FolderPlus className="size-4" aria-hidden="true" />
      <span>{p.labels.createFolderAction}</span>
    </button>
  </header>
);

const FoldersOverviewTabsBar = ({
  folders,
  activeTab,
  labels,
  formatValue,
  onTabChange,
}: {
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
    <legend className="sr-only">{labels.tabsGroupLabel}</legend>
    {FOLDERS_OVERVIEW_TAB_KEYS.map((tab) => {
      const count = countFoldersForTab(folders, tab);
      const isActive = activeTab === tab;
      return (
        <button
          key={tab}
          type="button"
          aria-pressed={isActive}
          onClick={() => onTabChange(tab)}
          className={foldersOverviewTabVariants({ active: isActive })}
        >
          <span>{getFoldersOverviewTabLabel(tab, labels)}</span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {formatFoldersOverviewNumber(count, formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

const FoldersOverviewSearchInput = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: FoldersOverviewScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="box-border flex h-9 min-w-48 flex-1 items-center gap-2 rounded-lg border border-border bg-card px-2.5 transition-colors duration-(--ui-duration-fast) focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20 @[720px]:max-w-72">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={labels.searchPlaceholder}
      aria-label={labels.searchAriaLabel}
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
    />
    {query.length > 0 && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel}
        onClick={() => onChange("")}
        className="box-border inline-flex size-5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const FoldersOverviewSortSelect = ({
  sortBy,
  labels,
  onSortChange,
}: {
  sortBy: FoldersOverviewSortBy;
  labels: FoldersOverviewScreenLabels;
  onSortChange: (sortBy: FoldersOverviewSortBy) => void;
}) => (
  <label className="box-border inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs text-muted-foreground focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20">
    <ArrowUpDown className="size-3.5 shrink-0" aria-hidden="true" />
    <select
      aria-label={labels.sortAriaLabel}
      value={sortBy}
      onChange={(event) => {
        if (isFoldersOverviewSortBy(event.target.value)) onSortChange(event.target.value);
      }}
      className="box-border cursor-pointer border-0 bg-transparent text-xs font-medium text-foreground outline-none"
    >
      {FOLDERS_OVERVIEW_SORT_KEYS.map((option) => (
        <option key={option} value={option}>
          {getFoldersOverviewSortLabel(option, labels)}
        </option>
      ))}
    </select>
  </label>
);

const FoldersOverviewViewToggle = ({
  viewMode,
  labels,
  onViewModeChange,
}: {
  viewMode: FoldersOverviewViewMode;
  labels: FoldersOverviewScreenLabels;
  onViewModeChange: (mode: FoldersOverviewViewMode) => void;
}) => (
  <fieldset
    data-slot="folders-overview-view-mode"
    className="m-0 inline-flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5"
  >
    <legend className="sr-only">{labels.viewModeGroupLabel}</legend>
    <button
      type="button"
      aria-label={labels.gridViewLabel}
      aria-pressed={viewMode === "grid"}
      onClick={() => onViewModeChange("grid")}
      className={foldersOverviewViewBtnVariants({ active: viewMode === "grid" })}
    >
      <LayoutGrid className="size-3.5" aria-hidden="true" />
    </button>
    <button
      type="button"
      aria-label={labels.listViewLabel}
      aria-pressed={viewMode === "list"}
      onClick={() => onViewModeChange("list")}
      className={foldersOverviewViewBtnVariants({ active: viewMode === "list" })}
    >
      <List className="size-3.5" aria-hidden="true" />
    </button>
  </fieldset>
);

const FoldersOverviewSortAndView = ({
  sortBy,
  viewMode,
  labels,
  onSortChange,
  onViewModeChange,
}: {
  sortBy: FoldersOverviewSortBy;
  viewMode: FoldersOverviewViewMode;
  labels: FoldersOverviewScreenLabels;
  onSortChange: (sortBy: FoldersOverviewSortBy) => void;
  onViewModeChange: (mode: FoldersOverviewViewMode) => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <FoldersOverviewSortSelect sortBy={sortBy} labels={labels} onSortChange={onSortChange} />
    <FoldersOverviewViewToggle
      viewMode={viewMode}
      labels={labels}
      onViewModeChange={onViewModeChange}
    />
  </div>
);

export interface FoldersOverviewControlsProps {
  folders: readonly FoldersOverviewFolderItem[];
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
}

export const FoldersOverviewControls = (p: FoldersOverviewControlsProps) => (
  <div
    data-slot="folders-overview-controls"
    className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3"
  >
    <FoldersOverviewTabsBar
      folders={p.folders}
      activeTab={p.activeTab}
      labels={p.labels}
      formatValue={p.formatValue}
      onTabChange={p.onTabChange}
    />
    <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
      <FoldersOverviewSearchInput
        query={p.searchQuery}
        labels={p.labels}
        onChange={p.onSearchChange}
      />
      <FoldersOverviewSortAndView
        sortBy={p.sortBy}
        viewMode={p.viewMode}
        labels={p.labels}
        onSortChange={p.onSortChange}
        onViewModeChange={p.onViewModeChange}
      />
    </div>
  </div>
);
