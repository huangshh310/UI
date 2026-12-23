"use client";

/**
 * FolderDetailScreen 顶部面包屑、文件夹标题栏与轻量化筛选排序栏。
 */
import { ArrowUpDown, FilePlus2, Folder, Search, Upload, X } from "lucide-react";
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

const FolderDetailBreadcrumbs = (p: {
  breadcrumbs: readonly FolderDetailBreadcrumbItem[];
  navAriaLabel: string;
  onNavigate?: (crumb: FolderDetailBreadcrumbItem, index: number) => void;
}) => {
  if (p.breadcrumbs.length === 0) return null;
  return (
    <nav aria-label={p.navAriaLabel} data-slot="folder-detail-breadcrumbs">
      <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 text-[12px]">
        {p.breadcrumbs.map((crumb, index) => {
          const isLast = index === p.breadcrumbs.length - 1;
          return (
            <li key={crumb.id} className="inline-flex items-center gap-1">
              {isLast ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {crumb.label}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => p.onNavigate?.(crumb, index)}
                  className="box-border cursor-pointer appearance-none rounded border-0 bg-transparent px-1 py-0.5 text-[12px] text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                >
                  {crumb.label}
                </button>
              )}
              {!isLast && (
                <span className="text-muted-foreground/60" aria-hidden="true">
                  /
                </span>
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
  <header data-slot="folder-detail-header" className="flex flex-col gap-3">
    <FolderDetailBreadcrumbs
      breadcrumbs={p.breadcrumbs}
      navAriaLabel={p.navAriaLabel}
      onNavigate={p.onNavigateBreadcrumb}
    />
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <Folder className="size-5 shrink-0 fill-signal/20 text-signal" aria-hidden="true" />
          <h2 className="m-0 text-[19px] font-semibold tracking-tight text-foreground">
            {p.folderName ?? p.labels.defaultFolderName}
          </h2>
          <span className="font-mono text-[11.5px] text-muted-foreground tabular-nums">
            {p.labels.fileCountSummary(formatFolderDetailNumber(p.fileCount, p.formatValue))}
          </span>
        </div>
        {p.description && (
          <p className="m-0 mt-1 text-[12.5px] text-muted-foreground">{p.description}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-slot="folder-detail-create"
          onClick={p.onCreateFile}
          className={folderDetailSecondaryBtnClass}
        >
          <FilePlus2 className="size-3.5" aria-hidden="true" />
          <span>{p.labels.createFileAction}</span>
        </button>
        <button
          type="button"
          data-slot="folder-detail-upload"
          onClick={p.onUploadFile}
          className={folderDetailPrimaryBtnClass}
        >
          <Upload className="size-3.5" aria-hidden="true" />
          <span>{p.labels.uploadFileAction}</span>
        </button>
      </div>
    </div>
  </header>
);

const FolderDetailSearchInput = (p: {
  query: string;
  labels: FolderDetailScreenLabels;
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

const FolderDetailKindPills = (p: {
  files: readonly FolderDetailFileItem[];
  kindFilter: FolderDetailKindFilter;
  labels: FolderDetailScreenLabels;
  formatValue?: (value: number) => string;
  onKindFilterChange: (kind: FolderDetailKindFilter) => void;
}) => {
  const kinds = getVisibleDetailKinds(p.files);
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{p.labels.kindFilterGroupLabel}</legend>
      {kinds.map((kind) => {
        const active = p.kindFilter === kind;
        const count = countFilesByKind(p.files, kind);
        return (
          <button
            key={kind}
            type="button"
            aria-pressed={active}
            onClick={() => p.onKindFilterChange(kind)}
            className={folderDetailFilterPillVariants({ active })}
          >
            <span>{getFolderDetailKindLabel(kind, p.labels)}</span>
            <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
              {formatFolderDetailNumber(count, p.formatValue)}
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
    className="flex flex-wrap items-center justify-between gap-2.5"
  >
    <FolderDetailKindPills
      files={p.files}
      kindFilter={p.kindFilter}
      labels={p.labels}
      formatValue={p.formatValue}
      onKindFilterChange={p.onKindFilterChange}
    />
    <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
      <label className="box-border inline-flex h-8 items-center gap-1 rounded-lg bg-card px-2 text-[12px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] focus-within:shadow-[0_0_0_1px_var(--ui-ring)]">
        <ArrowUpDown className="size-3 shrink-0" aria-hidden="true" />
        <select
          aria-label={p.labels.sortAriaLabel}
          value={p.sortBy}
          onChange={(event) => {
            if (isFolderDetailSortBy(event.target.value)) p.onSortChange(event.target.value);
          }}
          className="box-border cursor-pointer border-0 bg-transparent text-[11.5px] font-medium text-foreground outline-none"
        >
          {FOLDER_DETAIL_SORT_KEYS.map((option) => (
            <option key={option} value={option}>
              {getFolderDetailSortLabel(option, p.labels)}
            </option>
          ))}
        </select>
      </label>
      <FolderDetailSearchInput
        query={p.searchQuery}
        labels={p.labels}
        onChange={p.onSearchChange}
      />
    </div>
  </div>
);
