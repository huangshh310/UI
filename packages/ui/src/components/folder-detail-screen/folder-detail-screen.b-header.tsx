"use client";

import { ArrowUpDown, ChevronRight, FilePlus2, Search, Upload, X } from "lucide-react";
import {
  countFilesByKind,
  FOLDER_DETAIL_SORT_KEYS,
  formatFolderDetailNumber,
  getFolderDetailKindLabel,
  getFolderDetailSortLabel,
  getVisibleDetailKinds,
  isFolderDetailSortBy,
} from "./folder-detail-screen.a-model.js";
import type {
  FolderDetailBreadcrumbItem,
  FolderDetailFileItem,
  FolderDetailKindFilter,
  FolderDetailScreenLabels,
  FolderDetailSortBy,
} from "./folder-detail-screen.types.js";
import {
  folderDetailFilterPillVariants,
  folderDetailPrimaryBtnClass,
  folderDetailSecondaryBtnClass,
} from "./folder-detail-screen.variants.js";

const FolderDetailBreadcrumbs = ({
  breadcrumbs,
  navAriaLabel,
  onNavigate,
}: {
  breadcrumbs: readonly FolderDetailBreadcrumbItem[];
  navAriaLabel: string;
  onNavigate?: (crumb: FolderDetailBreadcrumbItem, index: number) => void;
}) => {
  if (breadcrumbs.length === 0) return null;
  return (
    <nav aria-label={navAriaLabel} data-slot="folder-detail-breadcrumbs">
      <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 text-xs">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <li key={crumb.id} className="inline-flex items-center gap-1">
              {isLast ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {crumb.label}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate?.(crumb, index)}
                  className="box-border cursor-pointer appearance-none rounded border-0 bg-transparent px-1 py-0.5 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                >
                  {crumb.label}
                </button>
              )}
              {!isLast && (
                <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export interface FolderDetailHeaderProps {
  folderName?: string;
  description?: string;
  breadcrumbs: readonly FolderDetailBreadcrumbItem[];
  navAriaLabel: string;
  fileCount: number;
  labels: FolderDetailScreenLabels;
  formatValue?: (value: number) => string;
  onNavigateBreadcrumb?: (crumb: FolderDetailBreadcrumbItem, index: number) => void;
  onUploadFile?: () => void;
  onCreateFile?: () => void;
}

export const FolderDetailHeader = (p: FolderDetailHeaderProps) => (
  <header data-slot="folder-detail-header" className="flex flex-col gap-2.5">
    <FolderDetailBreadcrumbs
      breadcrumbs={p.breadcrumbs}
      navAriaLabel={p.navAriaLabel}
      onNavigate={p.onNavigateBreadcrumb}
    />
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {p.folderName ?? p.labels.defaultFolderName}
          </h2>
          <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground">
            {p.labels.fileCountSummary(formatFolderDetailNumber(p.fileCount, p.formatValue))}
          </span>
        </div>
        {p.description && <p className="m-0 mt-1 text-xs text-muted-foreground">{p.description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-slot="folder-detail-upload"
          onClick={p.onUploadFile}
          className={folderDetailSecondaryBtnClass}
        >
          <Upload className="size-3.5" aria-hidden="true" />
          <span>{p.labels.uploadFileAction}</span>
        </button>
        <button
          type="button"
          data-slot="folder-detail-create"
          onClick={p.onCreateFile}
          className={folderDetailPrimaryBtnClass}
        >
          <FilePlus2 className="size-3.5" aria-hidden="true" />
          <span>{p.labels.createFileAction}</span>
        </button>
      </div>
    </div>
  </header>
);

const FolderDetailSearchInput = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: FolderDetailScreenLabels;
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

export interface FolderDetailFilterBarProps {
  files: readonly FolderDetailFileItem[];
  searchQuery: string;
  kindFilter: FolderDetailKindFilter;
  sortBy: FolderDetailSortBy;
  labels: FolderDetailScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onKindFilterChange: (kind: FolderDetailKindFilter) => void;
  onSortChange: (sortBy: FolderDetailSortBy) => void;
}

const FolderDetailKindPills = ({
  files,
  kindFilter,
  labels,
  formatValue,
  onKindFilterChange,
}: {
  files: readonly FolderDetailFileItem[];
  kindFilter: FolderDetailKindFilter;
  labels: FolderDetailScreenLabels;
  formatValue?: (value: number) => string;
  onKindFilterChange: (kind: FolderDetailKindFilter) => void;
}) => {
  const kinds = getVisibleDetailKinds(files);
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
      <legend className="sr-only">{labels.kindFilterGroupLabel}</legend>
      {kinds.map((kind) => {
        const active = kindFilter === kind;
        const count = countFilesByKind(files, kind);
        return (
          <button
            key={kind}
            type="button"
            aria-pressed={active}
            onClick={() => onKindFilterChange(kind)}
            className={folderDetailFilterPillVariants({ active })}
          >
            <span>{getFolderDetailKindLabel(kind, labels)}</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatFolderDetailNumber(count, formatValue)}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
};

export const FolderDetailFilterBar = (p: FolderDetailFilterBarProps) => (
  <div
    data-slot="folder-detail-toolbar"
    className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3"
  >
    <FolderDetailKindPills
      files={p.files}
      kindFilter={p.kindFilter}
      labels={p.labels}
      formatValue={p.formatValue}
      onKindFilterChange={p.onKindFilterChange}
    />
    <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
      <FolderDetailSearchInput
        query={p.searchQuery}
        labels={p.labels}
        onChange={p.onSearchChange}
      />
      <label className="box-border inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs text-muted-foreground focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20">
        <ArrowUpDown className="size-3.5 shrink-0" aria-hidden="true" />
        <select
          aria-label={p.labels.sortAriaLabel}
          value={p.sortBy}
          onChange={(event) => {
            if (isFolderDetailSortBy(event.target.value)) p.onSortChange(event.target.value);
          }}
          className="box-border cursor-pointer border-0 bg-transparent text-xs font-medium text-foreground outline-none"
        >
          {FOLDER_DETAIL_SORT_KEYS.map((option) => (
            <option key={option} value={option}>
              {getFolderDetailSortLabel(option, p.labels)}
            </option>
          ))}
        </select>
      </label>
    </div>
  </div>
);
