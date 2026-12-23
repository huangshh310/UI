// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { FileType, getFileType } from "@/components/ui/file-type";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowUpDown,
  FilePlus2,
  Folder,
  FolderOpen,
  MoreHorizontal,
  Search,
  SearchX,
  Upload,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const folderDetailRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "h-[740px] min-h-[580px] overflow-hidden rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const folderDetailScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 py-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[720px]:px-8 @[720px]:py-7";

export const folderDetailPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const folderDetailSecondaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 text-[12px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const folderDetailFilterPillVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2.5 text-[12px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const folderDetailKindBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      kind: {
        doc: "bg-palette-blue/14 text-palette-blue",
        sheet: "bg-palette-green/14 text-palette-green",
        slide: "bg-palette-amber/16 text-palette-amber",
        image: "bg-palette-purple/14 text-palette-purple",
        code: "bg-signal/12 text-signal",
        archive: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { kind: "doc" },
  },
);

export const folderDetailCardClass = "group relative box-border flex min-w-0 flex-col gap-2";

export const folderDetailPreviewSurfaceClass =
  "relative flex h-[126px] w-full items-center justify-center overflow-hidden rounded-xl bg-secondary/35 shadow-[0_0_0_0.5px_var(--ui-border)] transition-[background-color,box-shadow] duration-(--ui-duration-fast) group-hover:bg-secondary/60 group-hover:shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.04)]";

export const folderDetailMenuClass =
  "absolute right-0 top-full z-(--ui-z-dropdown) mt-1 box-border min-w-36 overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_6px_20px_rgba(0,0,0,0.08)]";
export type FolderDetailFileKind = "doc" | "sheet" | "slide" | "image" | "code" | "archive";
export type FolderDetailKindFilter = "all" | FolderDetailFileKind;
export type FolderDetailSortBy = "updated" | "name" | "size";

export interface FolderDetailBreadcrumbItem {
  id: string;
  label: string;
}

export interface FolderDetailFileAction {
  id: string;
  label: string;
  danger?: boolean;
}

export interface FolderDetailFileItem {
  id: string;
  name: string;
  kind: FolderDetailFileKind;
  previewSummary?: string;
  previewMeta?: string;
  thumbnailUrl?: string;
  sizeLabel: string;
  sizeBytes?: number;
  updatedAt: string;
  updatedOrder?: number;
  owner: string;
  ownerInitials?: string;
  actions?: readonly FolderDetailFileAction[];
}

export interface FolderDetailScreenData {
  folderName?: string;
  description?: string;
  breadcrumbs?: readonly FolderDetailBreadcrumbItem[];
  files?: readonly FolderDetailFileItem[];
  defaultFileActions?: readonly FolderDetailFileAction[];
}

export interface FolderDetailScreenLabels extends DataStateLabels {
  defaultFolderName: string;
  breadcrumbNavLabel: string;
  uploadFileAction: string;
  createFileAction: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearchLabel: string;
  kindFilterGroupLabel: string;
  kindAll: string;
  kindLabels: Record<FolderDetailFileKind, string>;
  sortAriaLabel: string;
  sortUpdated: string;
  sortName: string;
  sortSize: string;
  fileCountSummary: (count: string) => string;
  moreActionsAriaLabel: (fileName: string) => string;
  openFileAriaLabel: (fileName: string) => string;
  ownerPrefix: (owner: string) => string;
  emptyFolderTitle: string;
  emptyFolderDescription: string;
  filteredEmptyTitle: string;
  filteredEmptyDescription: string;
  resetFiltersAction: string;
  actionRename: string;
  actionDownload: string;
  actionShare: string;
  actionDelete: string;
}

export interface FolderDetailScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  kindFilter?: FolderDetailKindFilter;
  defaultKindFilter?: FolderDetailKindFilter;
  onKindFilterChange?: (kind: FolderDetailKindFilter) => void;
  sortBy?: FolderDetailSortBy;
  defaultSortBy?: FolderDetailSortBy;
  onSortByChange?: (sortBy: FolderDetailSortBy) => void;
  onNavigateBreadcrumb?: (crumb: FolderDetailBreadcrumbItem, index: number) => void;
  onUploadFile?: () => void;
  onCreateFile?: () => void;
  onOpenFile?: (file: FolderDetailFileItem) => void;
  onFileAction?: (file: FolderDetailFileItem, actionId: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<FolderDetailScreenLabels>;
}

export type FolderDetailScreenProps<TSource = FolderDetailScreenData> =
  FolderDetailScreenBaseProps & DataSourceProps<FolderDetailScreenData, TSource>;
const FOLDER_DETAIL_KIND_FILTERS: readonly FolderDetailKindFilter[] = [
  "all",
  "doc",
  "sheet",
  "slide",
  "image",
  "code",
  "archive",
];

const FOLDER_DETAIL_SORT_KEYS: readonly FolderDetailSortBy[] = ["updated", "name", "size"];

const DEFAULT_FOLDER_DETAIL_LABELS: FolderDetailScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultFolderName: "未命名文件夹",
  breadcrumbNavLabel: "文件夹路径导航",
  uploadFileAction: "上传文件",
  createFileAction: "新建文件",
  searchPlaceholder: "搜索文件名、摘要或所有者…",
  searchAriaLabel: "搜索当前文件夹内文件",
  clearSearchLabel: "清空搜索关键词",
  kindFilterGroupLabel: "按文件类型筛选",
  kindAll: "全部",
  kindLabels: {
    doc: "文档",
    sheet: "表格",
    slide: "演示",
    image: "图片",
    code: "代码",
    archive: "压缩包",
  },
  sortAriaLabel: "文件排序方式",
  sortUpdated: "最近更新",
  sortName: "文件名",
  sortSize: "体积从大到小",
  fileCountSummary: (count) => `共 ${count} 份文件`,
  moreActionsAriaLabel: (fileName) => `${fileName} 更多操作`,
  openFileAriaLabel: (fileName) => `打开文件 ${fileName}`,
  ownerPrefix: (owner) => `所有者：${owner}`,
  emptyFolderTitle: "此文件夹目前为空",
  emptyFolderDescription: "上传本地文档、图表或代码文件，或直接在此文件夹内新建文档。",
  filteredEmptyTitle: "没有符合条件的文件",
  filteredEmptyDescription: "尝试更换文件类型筛选条件，或清空当前搜索词。",
  resetFiltersAction: "重置筛选",
  actionRename: "重命名",
  actionDownload: "下载副本",
  actionShare: "复制共享链接",
  actionDelete: "移至回收站",
};

const mergeFolderDetailLabels = (
  custom?: Partial<FolderDetailScreenLabels>,
): FolderDetailScreenLabels => ({
  ...DEFAULT_FOLDER_DETAIL_LABELS,
  ...custom,
  kindLabels: {
    ...DEFAULT_FOLDER_DETAIL_LABELS.kindLabels,
    ...custom?.kindLabels,
  },
});

const isFolderDetailDataEmpty = (data?: FolderDetailScreenData): boolean => {
  if (!data) return true;
  const hasName = Boolean(data.folderName?.trim());
  const hasCrumbs = (data.breadcrumbs?.length ?? 0) > 0;
  const hasFiles = (data.files?.length ?? 0) > 0;
  return !hasName && !hasCrumbs && !hasFiles;
};

const isSafeFolderDetailUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const formatFolderDetailNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const getFolderDetailKindLabel = (
  kind: FolderDetailKindFilter,
  labels: FolderDetailScreenLabels,
): string => (kind === "all" ? labels.kindAll : labels.kindLabels[kind]);

const getFolderDetailSortLabel = (
  sortBy: FolderDetailSortBy,
  labels: FolderDetailScreenLabels,
): string => {
  if (sortBy === "name") return labels.sortName;
  if (sortBy === "size") return labels.sortSize;
  return labels.sortUpdated;
};

const isFolderDetailSortBy = (value: string): value is FolderDetailSortBy =>
  value === "updated" || value === "name" || value === "size";

const resolveFileActionItems = (
  file: FolderDetailFileItem,
  modelDefaults: readonly FolderDetailFileAction[] | undefined,
  labels: FolderDetailScreenLabels,
): readonly FolderDetailFileAction[] => {
  if (file.actions && file.actions.length > 0) return file.actions;
  if (modelDefaults && modelDefaults.length > 0) return modelDefaults;
  return [
    { id: "rename", label: labels.actionRename },
    { id: "download", label: labels.actionDownload },
    { id: "share", label: labels.actionShare },
    { id: "delete", label: labels.actionDelete, danger: true },
  ];
};

const countFilesByKind = (
  files: readonly FolderDetailFileItem[],
  kind: FolderDetailKindFilter,
): number => {
  if (kind === "all") return files.length;
  return files.filter((file) => file.kind === kind).length;
};

const compareDetailFiles = (
  a: FolderDetailFileItem,
  b: FolderDetailFileItem,
  sortBy: FolderDetailSortBy,
  indexMap: ReadonlyMap<string, number>,
): number => {
  if (sortBy === "name") return a.name.localeCompare(b.name, "zh-Hans-CN");
  if (sortBy === "size") return (b.sizeBytes ?? 0) - (a.sizeBytes ?? 0);
  const orderA = a.updatedOrder ?? -(indexMap.get(a.id) ?? 0);
  const orderB = b.updatedOrder ?? -(indexMap.get(b.id) ?? 0);
  return orderB - orderA;
};

const filterAndSortDetailFiles = (
  files: readonly FolderDetailFileItem[],
  kindFilter: FolderDetailKindFilter,
  query: string,
  sortBy: FolderDetailSortBy,
): readonly FolderDetailFileItem[] => {
  const normalized = query.trim().toLowerCase();
  const indexMap = new Map(files.map((item, idx) => [item.id, idx]));
  const filtered = files.filter((file) => {
    if (kindFilter !== "all" && file.kind !== kindFilter) return false;
    if (!normalized) return true;
    const inName = file.name.toLowerCase().includes(normalized);
    const inSummary = file.previewSummary?.toLowerCase().includes(normalized) ?? false;
    const inOwner = file.owner.toLowerCase().includes(normalized);
    return inName || inSummary || inOwner;
  });
  filtered.sort((a, b) => compareDetailFiles(a, b, sortBy, indexMap));
  return filtered;
};

const getVisibleDetailKinds = (
  files: readonly FolderDetailFileItem[],
): readonly FolderDetailKindFilter[] => {
  const present = new Set<FolderDetailFileKind>(files.map((file) => file.kind));
  return FOLDER_DETAIL_KIND_FILTERS.filter((kind) => kind === "all" || present.has(kind));
};

const useFolderDetailControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripFolderDetailProps = (
  props: FolderDetailScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchQueryChange: _osqc,
    kindFilter: _kf,
    defaultKindFilter: _dkf,
    onKindFilterChange: _okfc,
    sortBy: _sb,
    defaultSortBy: _dsb,
    onSortByChange: _osbc,
    onNavigateBreadcrumb: _onb,
    onUploadFile: _ouf,
    onCreateFile: _ocf,
    onOpenFile: _oof,
    onFileAction: _ofa,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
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

interface FolderDetailHeaderProps {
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

const FolderDetailHeader = (p: FolderDetailHeaderProps) => (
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

interface FolderDetailFilterBarProps {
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

const FolderDetailFilterBar = (p: FolderDetailFilterBarProps) => (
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
const fallbackExtensionForKind = (kind: FolderDetailFileKind): string => {
  if (kind === "sheet") return "xlsx";
  if (kind === "slide") return "pptx";
  if (kind === "image") return "png";
  if (kind === "code") return "ts";
  if (kind === "archive") return "zip";
  return "docx";
};

const resolveFileTypeToken = (file: FolderDetailFileItem): string => {
  const detected = getFileType(file.name);
  return detected && detected !== "empty" ? detected : fallbackExtensionForKind(file.kind);
};

interface FolderDetailFilePreviewProps {
  file: FolderDetailFileItem;
  labels: FolderDetailScreenLabels;
}

const FolderDetailFilePreview = ({ file }: FolderDetailFilePreviewProps) => {
  const safeThumb = isSafeFolderDetailUrl(file.thumbnailUrl) ? file.thumbnailUrl : undefined;
  return (
    <div data-slot="folder-detail-preview" className={folderDetailPreviewSurfaceClass}>
      {safeThumb ? (
        <img src={safeThumb} alt="" aria-hidden="true" className="size-full object-cover" />
      ) : (
        <span aria-hidden="true" className="inline-flex">
          <FileType type={resolveFileTypeToken(file)} size="lg" />
        </span>
      )}
    </div>
  );
};
const FileCardActionMenu = (p: {
  file: FolderDetailFileItem;
  actions: readonly FolderDetailFileAction[];
  open: boolean;
  labels: FolderDetailScreenLabels;
  onToggle: () => void;
  onTrigger: (actionId: string) => void;
}) => (
  <div className="relative shrink-0">
    <button
      type="button"
      aria-label={p.labels.moreActionsAriaLabel(p.file.name)}
      aria-expanded={p.open}
      data-slot="folder-detail-file-more"
      onClick={p.onToggle}
      className="box-border inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <MoreHorizontal className="size-3.5" aria-hidden="true" />
    </button>
    {p.open && (
      <div data-slot="folder-detail-file-menu" className={folderDetailMenuClass}>
        {p.actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => p.onTrigger(action.id)}
            className={cn(
              "box-border flex w-full cursor-pointer appearance-none items-center rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
              action.danger ? "text-destructive" : "text-foreground",
            )}
          >
            {action.label}
          </button>
        ))}
      </div>
    )}
  </div>
);

const FolderDetailFileCard = (p: {
  file: FolderDetailFileItem;
  actions: readonly FolderDetailFileAction[];
  menuOpen: boolean;
  labels: FolderDetailScreenLabels;
  onToggleMenu: () => void;
  onOpenFile?: (file: FolderDetailFileItem) => void;
  onAction: (actionId: string) => void;
}) => (
  <article
    data-slot="folder-detail-file-card"
    data-file-id={p.file.id}
    className={folderDetailCardClass}
  >
    <button
      type="button"
      aria-label={p.labels.openFileAriaLabel(p.file.name)}
      onClick={() => p.onOpenFile?.(p.file)}
      className="box-border flex w-full cursor-pointer appearance-none flex-col border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <FolderDetailFilePreview file={p.file} labels={p.labels} />
    </button>
    <div className="flex items-start justify-between gap-1.5 px-0.5">
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[12.5px] font-semibold text-foreground">{p.file.name}</p>
        <p
          className="m-0 mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums"
          title={p.labels.ownerPrefix(p.file.owner)}
        >
          {p.labels.kindLabels[p.file.kind]} · {p.file.updatedAt} · {p.file.sizeLabel}
        </p>
      </div>
      <FileCardActionMenu
        file={p.file}
        actions={p.actions}
        open={p.menuOpen}
        labels={p.labels}
        onToggle={p.onToggleMenu}
        onTrigger={p.onAction}
      />
    </div>
  </article>
);

const FolderDetailEmptyState = (p: {
  isFilteredEmpty: boolean;
  labels: FolderDetailScreenLabels;
  onUploadFile?: () => void;
  onCreateFile?: () => void;
  onResetFilters: () => void;
}) => (
  <div
    data-slot={p.isFilteredEmpty ? "folder-detail-filtered-empty" : "folder-detail-empty-folder"}
    className="box-border flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-border bg-secondary/25 px-5 py-12 text-center"
  >
    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
      {p.isFilteredEmpty ? (
        <SearchX className="size-5" aria-hidden="true" />
      ) : (
        <FolderOpen className="size-5" aria-hidden="true" />
      )}
    </span>
    <p className="m-0 text-[13px] font-semibold text-foreground">
      {p.isFilteredEmpty ? p.labels.filteredEmptyTitle : p.labels.emptyFolderTitle}
    </p>
    <p className="m-0 max-w-md text-[12px] text-muted-foreground">
      {p.isFilteredEmpty ? p.labels.filteredEmptyDescription : p.labels.emptyFolderDescription}
    </p>
    <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
      {p.isFilteredEmpty ? (
        <button type="button" onClick={p.onResetFilters} className={folderDetailSecondaryBtnClass}>
          {p.labels.resetFiltersAction}
        </button>
      ) : (
        <>
          <button type="button" onClick={p.onCreateFile} className={folderDetailSecondaryBtnClass}>
            <FilePlus2 className="size-3.5" aria-hidden="true" />
            <span>{p.labels.createFileAction}</span>
          </button>
          <button type="button" onClick={p.onUploadFile} className={folderDetailPrimaryBtnClass}>
            <Upload className="size-3.5" aria-hidden="true" />
            <span>{p.labels.uploadFileAction}</span>
          </button>
        </>
      )}
    </div>
  </div>
);

interface FolderDetailGridProps {
  totalCount: number;
  visibleFiles: readonly FolderDetailFileItem[];
  defaultActions?: readonly FolderDetailFileAction[];
  labels: FolderDetailScreenLabels;
  onOpenFile?: (file: FolderDetailFileItem) => void;
  onFileAction?: (file: FolderDetailFileItem, actionId: string) => void;
  onUploadFile?: () => void;
  onCreateFile?: () => void;
  onResetFilters: () => void;
}

const FolderDetailGrid = (p: FolderDetailGridProps) => {
  const [openMenuFileId, setOpenMenuFileId] = useState<string | null>(null);

  if (p.visibleFiles.length === 0) {
    return (
      <FolderDetailEmptyState
        isFilteredEmpty={p.totalCount > 0}
        labels={p.labels}
        onUploadFile={p.onUploadFile}
        onCreateFile={p.onCreateFile}
        onResetFilters={p.onResetFilters}
      />
    );
  }

  return (
    <div
      data-slot="folder-detail-grid"
      className="grid grid-cols-1 gap-4 @[440px]:grid-cols-2 @[680px]:grid-cols-3 @[920px]:grid-cols-4"
    >
      {p.visibleFiles.map((file) => {
        const actions = resolveFileActionItems(file, p.defaultActions, p.labels);
        const isMenuOpen = openMenuFileId === file.id;
        return (
          <FolderDetailFileCard
            key={file.id}
            file={file}
            actions={actions}
            menuOpen={isMenuOpen}
            labels={p.labels}
            onToggleMenu={() => setOpenMenuFileId(isMenuOpen ? null : file.id)}
            onOpenFile={p.onOpenFile}
            onAction={(actionId) => {
              setOpenMenuFileId(null);
              p.onFileAction?.(file, actionId);
            }}
          />
        );
      })}
    </div>
  );
};
const useFolderDetailState = <TSource,>(props: FolderDetailScreenProps<TSource>) => {
  const adapted = useAdaptedData<FolderDetailScreenData, TSource>(props);
  const model = useMemo<FolderDetailScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(() => mergeFolderDetailLabels(props.labels), [props.labels]);
  const [searchQuery, setSearchQuery] = useFolderDetailControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const [kindFilter, setKindFilter] = useFolderDetailControlledState(
    props.kindFilter,
    props.defaultKindFilter ?? "all",
    props.onKindFilterChange,
  );
  const [sortBy, setSortBy] = useFolderDetailControlledState(
    props.sortBy,
    props.defaultSortBy ?? "updated",
    props.onSortByChange,
  );
  const files = useMemo(() => model.files ?? [], [model.files]);
  const visibleFiles = useMemo(
    () => filterAndSortDetailFiles(files, kindFilter, searchQuery, sortBy),
    [files, kindFilter, searchQuery, sortBy],
  );
  const resetFilters = () => {
    setKindFilter("all");
    setSearchQuery("");
  };
  return {
    model,
    labels,
    files,
    visibleFiles,
    searchQuery,
    setSearchQuery,
    kindFilter,
    setKindFilter,
    sortBy,
    setSortBy,
    resetFilters,
    resolvedStatus: resolveDataStatus(props.status, isFolderDetailDataEmpty(adapted)),
  };
};

type FolderDetailState<TSource> = ReturnType<typeof useFolderDetailState<TSource>>;

const FolderDetailBody = <TSource,>(p: {
  state: FolderDetailState<TSource>;
  props: FolderDetailScreenProps<TSource>;
  navAriaLabel: string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={folderDetailScrollClass}
  >
    <FolderDetailHeader
      folderName={p.state.model.folderName}
      description={p.state.model.description}
      breadcrumbs={p.state.model.breadcrumbs ?? []}
      navAriaLabel={p.navAriaLabel}
      fileCount={p.state.visibleFiles.length}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onNavigateBreadcrumb={p.props.onNavigateBreadcrumb}
      onUploadFile={p.props.onUploadFile}
      onCreateFile={p.props.onCreateFile}
    />
    {p.state.files.length > 0 && (
      <FolderDetailFilterBar
        files={p.state.files}
        searchQuery={p.state.searchQuery}
        kindFilter={p.state.kindFilter}
        sortBy={p.state.sortBy}
        labels={p.state.labels}
        formatValue={p.props.formatValue}
        onSearchChange={p.state.setSearchQuery}
        onKindFilterChange={p.state.setKindFilter}
        onSortChange={p.state.setSortBy}
      />
    )}
    <FolderDetailGrid
      totalCount={p.state.files.length}
      visibleFiles={p.state.visibleFiles}
      defaultActions={p.state.model.defaultFileActions}
      labels={p.state.labels}
      onOpenFile={p.props.onOpenFile}
      onFileAction={p.props.onFileAction}
      onUploadFile={p.props.onUploadFile}
      onCreateFile={p.props.onCreateFile}
      onResetFilters={p.state.resetFilters}
    />
  </div>
);

export const FolderDetailScreen = <TSource = FolderDetailScreenData,>(
  props: FolderDetailScreenProps<TSource>,
) => {
  const uid = useId();
  const s = useFolderDetailState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripFolderDetailProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="folder-detail-screen"
      className={cn(folderDetailRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <FolderDetailBody
          state={s}
          props={props}
          navAriaLabel={`${s.labels.breadcrumbNavLabel} (${uid})`}
        />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
