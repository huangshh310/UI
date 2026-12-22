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
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Archive,
  ArrowUpDown,
  ChevronRight,
  Code2,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Image,
  MoreHorizontal,
  Presentation,
  Search,
  SearchX,
  Upload,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const folderDetailRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const folderDetailScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const folderDetailPrimaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const folderDetailSecondaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const folderDetailFilterPillVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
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
        doc: "bg-info/12 text-info",
        sheet: "bg-success/12 text-success",
        slide: "bg-warning/14 text-warning",
        image: "bg-info/12 text-info",
        code: "bg-info/12 text-info",
        archive: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { kind: "doc" },
  },
);

export const folderDetailCardClass =
  "group relative box-border flex min-w-0 flex-col rounded-2xl border border-border bg-card transition-colors duration-(--ui-duration-fast) hover:shadow-xs";

export const folderDetailPreviewSurfaceClass =
  "relative flex h-28 w-full flex-col justify-between overflow-hidden rounded-t-2xl border-b border-border bg-muted/45 p-3";

export const folderDetailMenuClass =
  "absolute right-0 bottom-full z-(--ui-z-dropdown) mb-1.5 box-border min-w-36 overflow-hidden rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-md";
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

const FolderDetailFilterBar = (p: FolderDetailFilterBarProps) => (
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
const FileKindIcon = ({ kind }: { kind: FolderDetailFileKind }) => {
  if (kind === "sheet") return <FileSpreadsheet className="size-3.5" aria-hidden="true" />;
  if (kind === "slide") return <Presentation className="size-3.5" aria-hidden="true" />;
  if (kind === "image") return <Image className="size-3.5" aria-hidden="true" />;
  if (kind === "code") return <Code2 className="size-3.5" aria-hidden="true" />;
  if (kind === "archive") return <Archive className="size-3.5" aria-hidden="true" />;
  return <FileText className="size-3.5" aria-hidden="true" />;
};

const FileKindPreviewGraphic = ({ file }: { file: FolderDetailFileItem }) => {
  if (file.kind === "sheet") {
    return (
      <div
        aria-hidden="true"
        className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-card p-1.5"
      >
        <span className="h-2 rounded-xs bg-success/25" />
        <span className="h-2 rounded-xs bg-muted" />
        <span className="h-2 rounded-xs bg-muted" />
        <span className="h-2 rounded-xs bg-muted" />
        <span className="h-2 rounded-xs bg-muted" />
        <span className="h-2 rounded-xs bg-success/20" />
      </div>
    );
  }
  if (file.kind === "code") {
    return (
      <div
        aria-hidden="true"
        className="flex flex-col gap-1 rounded-lg border border-border bg-card px-2 py-1.5 font-mono text-[10px] text-muted-foreground"
      >
        <span className="truncate">{file.previewSummary ?? "export const handler = () => {}"}</span>
      </div>
    );
  }
  if (file.kind === "slide") {
    return (
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2"
      >
        <span className="h-2.5 w-1/2 rounded-xs bg-warning/30" />
        <span className="size-5 rounded-md bg-muted" />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-1.5 rounded-lg border border-border bg-card p-2"
    >
      <span className="h-2 w-3/4 rounded-xs bg-muted" />
      <span className="h-2 w-1/2 rounded-xs bg-muted" />
    </div>
  );
};

interface FolderDetailFilePreviewProps {
  file: FolderDetailFileItem;
  labels: FolderDetailScreenLabels;
}

const FolderDetailFilePreview = ({ file, labels }: FolderDetailFilePreviewProps) => {
  const safeThumb = isSafeFolderDetailUrl(file.thumbnailUrl) ? file.thumbnailUrl : undefined;
  return (
    <div data-slot="folder-detail-preview" className={folderDetailPreviewSurfaceClass}>
      <div className="flex items-center justify-between gap-2">
        <span className={folderDetailKindBadgeVariants({ kind: file.kind })}>
          <FileKindIcon kind={file.kind} />
          <span>{labels.kindLabels[file.kind]}</span>
        </span>
        {file.previewMeta && (
          <span className="font-mono text-[11px] text-muted-foreground">{file.previewMeta}</span>
        )}
      </div>
      {safeThumb ? (
        <img
          src={safeThumb}
          alt=""
          aria-hidden="true"
          className="h-14 w-full rounded-lg border border-border object-cover"
        />
      ) : (
        <FileKindPreviewGraphic file={file} />
      )}
    </div>
  );
};
const FileCardActionMenu = ({
  file,
  actions,
  open,
  labels,
  onToggle,
  onTrigger,
}: {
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
      aria-label={labels.moreActionsAriaLabel(file.name)}
      aria-expanded={open}
      data-slot="folder-detail-file-more"
      onClick={onToggle}
      className="box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-transparent bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:border-border hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <MoreHorizontal className="size-4" aria-hidden="true" />
    </button>
    {open && (
      <div data-slot="folder-detail-file-menu" className={folderDetailMenuClass}>
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => onTrigger(action.id)}
            className={cn(
              "box-border flex w-full cursor-pointer appearance-none items-center rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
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

interface FolderDetailFileCardProps {
  file: FolderDetailFileItem;
  actions: readonly FolderDetailFileAction[];
  menuOpen: boolean;
  labels: FolderDetailScreenLabels;
  onToggleMenu: () => void;
  onOpenFile?: (file: FolderDetailFileItem) => void;
  onAction: (actionId: string) => void;
}

const FolderDetailFileCard = (p: FolderDetailFileCardProps) => (
  <article
    data-slot="folder-detail-file-card"
    data-file-id={p.file.id}
    className={folderDetailCardClass}
  >
    <button
      type="button"
      aria-label={p.labels.openFileAriaLabel(p.file.name)}
      onClick={() => p.onOpenFile?.(p.file)}
      className="box-border flex w-full flex-1 cursor-pointer appearance-none flex-col border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <FolderDetailFilePreview file={p.file} labels={p.labels} />
      <div className="flex w-full flex-1 flex-col gap-1.5 p-3.5 pb-2">
        <span className="block truncate text-sm font-semibold text-foreground">{p.file.name}</span>
        {p.file.previewSummary && (
          <span className="line-clamp-2 block text-xs text-muted-foreground">
            {p.file.previewSummary}
          </span>
        )}
      </div>
    </button>
    <div className="flex items-center justify-between gap-2 border-t border-border px-3.5 py-2 text-xs">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-muted-foreground">
        <span className="font-mono">{p.file.sizeLabel}</span>
        <span aria-hidden="true">·</span>
        <span>{p.file.updatedAt}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate" title={p.labels.ownerPrefix(p.file.owner)}>
          {p.file.owner}
        </span>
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

const FolderDetailEmptyState = ({
  isFilteredEmpty,
  labels,
  onUploadFile,
  onCreateFile,
  onResetFilters,
}: {
  isFilteredEmpty: boolean;
  labels: FolderDetailScreenLabels;
  onUploadFile?: () => void;
  onCreateFile?: () => void;
  onResetFilters: () => void;
}) => (
  <div
    data-slot={isFilteredEmpty ? "folder-detail-filtered-empty" : "folder-detail-empty-folder"}
    className="box-border flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-5 py-12 text-center"
  >
    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
      {isFilteredEmpty ? (
        <SearchX className="size-6" aria-hidden="true" />
      ) : (
        <FolderOpen className="size-6" aria-hidden="true" />
      )}
    </span>
    <p className="m-0 text-sm font-semibold text-foreground">
      {isFilteredEmpty ? labels.filteredEmptyTitle : labels.emptyFolderTitle}
    </p>
    <p className="m-0 max-w-md text-xs text-muted-foreground">
      {isFilteredEmpty ? labels.filteredEmptyDescription : labels.emptyFolderDescription}
    </p>
    <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
      {isFilteredEmpty ? (
        <button type="button" onClick={onResetFilters} className={folderDetailSecondaryBtnClass}>
          {labels.resetFiltersAction}
        </button>
      ) : (
        <>
          <button type="button" onClick={onUploadFile} className={folderDetailSecondaryBtnClass}>
            <Upload className="size-3.5" aria-hidden="true" />
            <span>{labels.uploadFileAction}</span>
          </button>
          <button type="button" onClick={onCreateFile} className={folderDetailPrimaryBtnClass}>
            <FilePlus2 className="size-3.5" aria-hidden="true" />
            <span>{labels.createFileAction}</span>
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
      className="grid grid-cols-1 gap-3.5 @[560px]:grid-cols-2 @[900px]:grid-cols-3"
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
