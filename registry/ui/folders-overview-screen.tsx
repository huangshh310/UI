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
  ArrowUpDown,
  ArrowUpRight,
  FileStack,
  Folder,
  FolderPlus,
  FolderSearch,
  LayoutGrid,
  List,
  Search,
  Users,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useMemo, useState } from "react";

export const foldersOverviewRootVariants = cva(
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

export const foldersOverviewScrollClass =
  "flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const foldersOverviewPrimaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewTabVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const foldersOverviewViewBtnVariants = cva(
  "box-border inline-flex size-8 cursor-pointer appearance-none items-center justify-center rounded-md border-0 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const foldersOverviewToneVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-xl",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        info: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        signal: "bg-info/12 text-info",
        neutral: "bg-muted text-muted-foreground",
      },
      size: {
        sm: "size-9",
        md: "size-10",
      },
    },
    defaultVariants: { tone: "primary", size: "md" },
  },
);

export const foldersOverviewCardClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewRowClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewTemplateCardClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none flex-col gap-2.5 rounded-2xl border border-border bg-card p-4 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      kind: {
        shared: "bg-info/12 text-info",
        archived: "bg-muted text-muted-foreground",
        pinned: "bg-warning/14 text-warning",
        category: "bg-secondary text-secondary-foreground",
      },
    },
    defaultVariants: { kind: "category" },
  },
);
export type FoldersOverviewTab = "all" | "shared" | "recent" | "archived";
export type FoldersOverviewSortBy = "updated" | "name" | "count";
export type FoldersOverviewViewMode = "grid" | "list";
export type FoldersOverviewTone = "primary" | "info" | "success" | "warning" | "signal" | "neutral";

export interface FoldersOverviewCollaborator {
  id: string;
  name: string;
  initials?: string;
}

export interface FoldersOverviewFolderItem {
  id: string;
  name: string;
  description?: string;
  tone?: FoldersOverviewTone;
  fileCount: number;
  updatedAt: string;
  updatedOrder?: number;
  collaborators?: readonly FoldersOverviewCollaborator[];
  shared?: boolean;
  recent?: boolean;
  archived?: boolean;
  pinned?: boolean;
}

export interface FoldersOverviewTemplateItem {
  id: string;
  title: string;
  description?: string;
  category?: string;
  tone?: FoldersOverviewTone;
  fileCount?: number;
}

export interface FoldersOverviewScreenData {
  title?: string;
  subtitle?: string;
  folders?: readonly FoldersOverviewFolderItem[];
  templates?: readonly FoldersOverviewTemplateItem[];
}

export interface FoldersOverviewScreenLabels extends DataStateLabels {
  defaultTitle: string;
  createFolderAction: string;
  tabsGroupLabel: string;
  tabAll: string;
  tabShared: string;
  tabRecent: string;
  tabArchived: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearchLabel: string;
  sortAriaLabel: string;
  sortUpdated: string;
  sortName: string;
  sortCount: string;
  viewModeGroupLabel: string;
  gridViewLabel: string;
  listViewLabel: string;
  folderCountSummary: (count: string) => string;
  filesCountLabel: (count: string) => string;
  updatedAtPrefix: (time: string) => string;
  sharedBadge: string;
  archivedBadge: string;
  pinnedBadge: string;
  collaboratorsAriaLabel: (names: string) => string;
  filteredEmptyTitle: string;
  filteredEmptyDescription: string;
  resetFiltersAction: string;
  templatesHeading: string;
  templatesSubtitle: string;
  useTemplateAction: string;
  templateFilesCount: (count: string) => string;
}

export interface FoldersOverviewScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeTab?: FoldersOverviewTab;
  defaultActiveTab?: FoldersOverviewTab;
  onTabChange?: (tab: FoldersOverviewTab) => void;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  sortBy?: FoldersOverviewSortBy;
  defaultSortBy?: FoldersOverviewSortBy;
  onSortByChange?: (sortBy: FoldersOverviewSortBy) => void;
  viewMode?: FoldersOverviewViewMode;
  defaultViewMode?: FoldersOverviewViewMode;
  onViewModeChange?: (mode: FoldersOverviewViewMode) => void;
  onCreateFolder?: () => void;
  onSelectFolder?: (folder: FoldersOverviewFolderItem) => void;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<FoldersOverviewScreenLabels>;
}

export type FoldersOverviewScreenProps<TSource = FoldersOverviewScreenData> =
  FoldersOverviewScreenBaseProps & DataSourceProps<FoldersOverviewScreenData, TSource>;
const FOLDERS_OVERVIEW_TAB_KEYS: readonly FoldersOverviewTab[] = [
  "all",
  "shared",
  "recent",
  "archived",
];

const FOLDERS_OVERVIEW_SORT_KEYS: readonly FoldersOverviewSortBy[] = ["updated", "name", "count"];

const DEFAULT_FOLDERS_OVERVIEW_LABELS: FoldersOverviewScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "文件夹工作台",
  createFolderAction: "新建文件夹",
  tabsGroupLabel: "文件夹分类视图",
  tabAll: "全部",
  tabShared: "共享",
  tabRecent: "最近",
  tabArchived: "已归档",
  searchPlaceholder: "搜索文件夹名称或说明…",
  searchAriaLabel: "搜索文件夹",
  clearSearchLabel: "清空搜索关键词",
  sortAriaLabel: "排序方式",
  sortUpdated: "最近更新",
  sortName: "名称排序",
  sortCount: "文件数最多",
  viewModeGroupLabel: "文件夹展示视图",
  gridViewLabel: "网格视图",
  listViewLabel: "列表视图",
  folderCountSummary: (count) => `共 ${count} 个文件夹`,
  filesCountLabel: (count) => `${count} 份文件`,
  updatedAtPrefix: (time) => `更新于 ${time}`,
  sharedBadge: "共享",
  archivedBadge: "已归档",
  pinnedBadge: "置顶",
  collaboratorsAriaLabel: (names) => `协作者：${names}`,
  filteredEmptyTitle: "未找到匹配的文件夹",
  filteredEmptyDescription: "可以调整当前页签或清空搜索词后重新查看。",
  resetFiltersAction: "重置筛选",
  templatesHeading: "从文件模板开始",
  templatesSubtitle: "套用预设目录与文档结构，快速初始化新项目文件夹。",
  useTemplateAction: "使用模板",
  templateFilesCount: (count) => `含 ${count} 份示例文件`,
};

const isFoldersOverviewDataEmpty = (data?: FoldersOverviewScreenData): boolean => {
  if (!data) return true;
  const folderLen = data.folders?.length ?? 0;
  const templateLen = data.templates?.length ?? 0;
  return folderLen === 0 && templateLen === 0;
};

const formatFoldersOverviewNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const getFolderCollaboratorInitials = (collab: FoldersOverviewCollaborator): string => {
  if (collab.initials) return collab.initials.slice(0, 2).toUpperCase();
  const trimmed = collab.name.trim();
  return trimmed ? trimmed.slice(0, 2).toUpperCase() : "成员";
};

const matchesFolderOverviewTab = (
  folder: FoldersOverviewFolderItem,
  tab: FoldersOverviewTab,
): boolean => {
  if (tab === "archived") return Boolean(folder.archived);
  if (folder.archived) return false;
  if (tab === "shared") return Boolean(folder.shared || (folder.collaborators?.length ?? 0) > 1);
  if (tab === "recent") return Boolean(folder.recent);
  return true;
};

const countFoldersForTab = (
  folders: readonly FoldersOverviewFolderItem[],
  tab: FoldersOverviewTab,
): number => folders.filter((item) => matchesFolderOverviewTab(item, tab)).length;

const getFoldersOverviewTabLabel = (
  tab: FoldersOverviewTab,
  labels: FoldersOverviewScreenLabels,
): string => {
  if (tab === "shared") return labels.tabShared;
  if (tab === "recent") return labels.tabRecent;
  if (tab === "archived") return labels.tabArchived;
  return labels.tabAll;
};

const getFoldersOverviewSortLabel = (
  sortBy: FoldersOverviewSortBy,
  labels: FoldersOverviewScreenLabels,
): string => {
  if (sortBy === "name") return labels.sortName;
  if (sortBy === "count") return labels.sortCount;
  return labels.sortUpdated;
};

const isFoldersOverviewSortBy = (value: string): value is FoldersOverviewSortBy =>
  value === "updated" || value === "name" || value === "count";

const compareFoldersBySort = (
  a: FoldersOverviewFolderItem,
  b: FoldersOverviewFolderItem,
  sortBy: FoldersOverviewSortBy,
  indexMap: ReadonlyMap<string, number>,
): number => {
  if (sortBy === "name") return a.name.localeCompare(b.name, "zh-Hans-CN");
  if (sortBy === "count") return b.fileCount - a.fileCount;
  const orderA = a.updatedOrder ?? -(indexMap.get(a.id) ?? 0);
  const orderB = b.updatedOrder ?? -(indexMap.get(b.id) ?? 0);
  return orderB - orderA;
};

const filterAndSortOverviewFolders = (
  folders: readonly FoldersOverviewFolderItem[],
  tab: FoldersOverviewTab,
  query: string,
  sortBy: FoldersOverviewSortBy,
): readonly FoldersOverviewFolderItem[] => {
  const normalized = query.trim().toLowerCase();
  const indexMap = new Map(folders.map((item, idx) => [item.id, idx]));
  const filtered = folders.filter((folder) => {
    if (!matchesFolderOverviewTab(folder, tab)) return false;
    if (!normalized) return true;
    const inName = folder.name.toLowerCase().includes(normalized);
    const inDesc = folder.description?.toLowerCase().includes(normalized) ?? false;
    return inName || inDesc;
  });
  filtered.sort((a, b) => compareFoldersBySort(a, b, sortBy, indexMap));
  return filtered;
};

const useFoldersOverviewControlledState = <T,>(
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

const stripFoldersOverviewProps = (
  props: FoldersOverviewScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    activeTab: _at,
    defaultActiveTab: _dat,
    onTabChange: _otc,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchQueryChange: _osqc,
    sortBy: _sb,
    defaultSortBy: _dsb,
    onSortByChange: _osbc,
    viewMode: _vm,
    defaultViewMode: _dvm,
    onViewModeChange: _ovmc,
    onCreateFolder: _ocf,
    onSelectFolder: _osf,
    onUseTemplate: _out,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface FoldersOverviewHeaderProps {
  title?: string;
  subtitle?: string;
  visibleCount: number;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onCreateFolder?: () => void;
}

const FoldersOverviewHeader = (p: FoldersOverviewHeaderProps) => (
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

interface FoldersOverviewControlsProps {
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

const FoldersOverviewControls = (p: FoldersOverviewControlsProps) => (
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
const FolderCollaboratorStack = ({
  collaborators,
  labels,
}: {
  collaborators?: readonly FoldersOverviewCollaborator[];
  labels: FoldersOverviewScreenLabels;
}) => {
  if (!collaborators || collaborators.length === 0) return null;
  const visible = collaborators.slice(0, 3);
  const extra = collaborators.length - visible.length;
  const names = collaborators.map((item) => item.name).join("、");
  return (
    <span
      aria-label={labels.collaboratorsAriaLabel(names)}
      title={names}
      className="inline-flex shrink-0 items-center -space-x-1.5"
    >
      {visible.map((member) => (
        <span
          key={member.id}
          className="inline-flex size-6 items-center justify-center rounded-full border border-card bg-secondary text-[10px] font-semibold text-secondary-foreground"
        >
          {getFolderCollaboratorInitials(member)}
        </span>
      ))}
      {extra > 0 && (
        <span className="inline-flex size-6 items-center justify-center rounded-full border border-card bg-muted font-mono text-[10px] font-medium text-muted-foreground">
          +{extra}
        </span>
      )}
    </span>
  );
};

const FolderStatusBadges = ({
  folder,
  labels,
}: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
}) => (
  <span className="inline-flex flex-wrap items-center gap-1">
    {folder.pinned && (
      <span className={foldersOverviewBadgeVariants({ kind: "pinned" })}>{labels.pinnedBadge}</span>
    )}
    {folder.shared && (
      <span className={foldersOverviewBadgeVariants({ kind: "shared" })}>{labels.sharedBadge}</span>
    )}
    {folder.archived && (
      <span className={foldersOverviewBadgeVariants({ kind: "archived" })}>
        {labels.archivedBadge}
      </span>
    )}
  </span>
);

const FolderGridCard = ({
  folder,
  labels,
  formatValue,
  onSelect,
}: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect?: (folder: FoldersOverviewFolderItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-card"
    data-folder-id={folder.id}
    onClick={() => onSelect?.(folder)}
    className={foldersOverviewCardClass}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <span
        className={foldersOverviewToneVariants({ tone: folder.tone ?? "primary", size: "md" })}
        aria-hidden="true"
      >
        <Folder className="size-5" />
      </span>
      <FolderStatusBadges folder={folder} labels={labels} />
    </div>
    <div className="min-w-0">
      <span className="block truncate text-sm font-semibold text-foreground">{folder.name}</span>
      {folder.description && (
        <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
          {folder.description}
        </span>
      )}
    </div>
    <div className="mt-auto flex w-full items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
      <span className="font-mono text-muted-foreground">
        {labels.filesCountLabel(formatFoldersOverviewNumber(folder.fileCount, formatValue))}
      </span>
      <div className="flex items-center gap-2">
        <FolderCollaboratorStack collaborators={folder.collaborators} labels={labels} />
        <span className="shrink-0 text-muted-foreground">{folder.updatedAt}</span>
      </div>
    </div>
  </button>
);

const FolderListRow = ({
  folder,
  labels,
  formatValue,
  onSelect,
}: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect?: (folder: FoldersOverviewFolderItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-row"
    data-folder-id={folder.id}
    onClick={() => onSelect?.(folder)}
    className={foldersOverviewRowClass}
  >
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span
        className={foldersOverviewToneVariants({ tone: folder.tone ?? "primary", size: "sm" })}
        aria-hidden="true"
      >
        <Folder className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-foreground">{folder.name}</span>
          <FolderStatusBadges folder={folder} labels={labels} />
        </div>
        {folder.description && (
          <span className="block truncate text-xs text-muted-foreground">{folder.description}</span>
        )}
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-4 text-xs">
      <span className="hidden items-center gap-1 font-mono text-muted-foreground @[520px]:inline-flex">
        {labels.filesCountLabel(formatFoldersOverviewNumber(folder.fileCount, formatValue))}
      </span>
      <FolderCollaboratorStack collaborators={folder.collaborators} labels={labels} />
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Users className="size-3.5 @[520px]:hidden" aria-hidden="true" />
        <span>{labels.updatedAtPrefix(folder.updatedAt)}</span>
      </span>
    </div>
  </button>
);

const FoldersFilteredEmpty = ({
  labels,
  onReset,
}: {
  labels: FoldersOverviewScreenLabels;
  onReset: () => void;
}) => (
  <div
    data-slot="folders-overview-filtered-empty"
    className="box-border flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center"
  >
    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
      <FolderSearch className="size-5" aria-hidden="true" />
    </span>
    <p className="m-0 text-sm font-semibold text-foreground">{labels.filteredEmptyTitle}</p>
    <p className="m-0 max-w-sm text-xs text-muted-foreground">{labels.filteredEmptyDescription}</p>
    <button
      type="button"
      onClick={onReset}
      className="box-border mt-1 cursor-pointer appearance-none rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {labels.resetFiltersAction}
    </button>
  </div>
);

interface FoldersOverviewCollectionProps {
  folders: readonly FoldersOverviewFolderItem[];
  viewMode: FoldersOverviewViewMode;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelectFolder?: (folder: FoldersOverviewFolderItem) => void;
  onResetFilters: () => void;
}

const FoldersOverviewCollection = (p: FoldersOverviewCollectionProps) => {
  if (p.folders.length === 0) {
    return <FoldersFilteredEmpty labels={p.labels} onReset={p.onResetFilters} />;
  }
  if (p.viewMode === "list") {
    return (
      <div data-slot="folders-overview-list" className="flex flex-col gap-2">
        {p.folders.map((folder) => (
          <FolderListRow
            key={folder.id}
            folder={folder}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelect={p.onSelectFolder}
          />
        ))}
      </div>
    );
  }
  return (
    <div
      data-slot="folders-overview-grid"
      className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2 @[880px]:grid-cols-3"
    >
      {p.folders.map((folder) => (
        <FolderGridCard
          key={folder.id}
          folder={folder}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelect={p.onSelectFolder}
        />
      ))}
    </div>
  );
};
interface FoldersOverviewTemplatesProps {
  templates: readonly FoldersOverviewTemplateItem[];
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
}

interface FolderTemplateCardProps {
  template: FoldersOverviewTemplateItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
}

const FolderTemplateFooter = ({
  fileCount,
  labels,
  formatValue,
}: {
  fileCount?: number;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="mt-auto flex w-full items-center justify-between gap-2 pt-1 text-xs">
    <span className="font-mono text-muted-foreground">
      {fileCount !== undefined
        ? labels.templateFilesCount(formatFoldersOverviewNumber(fileCount, formatValue))
        : ""}
    </span>
    <span className="inline-flex items-center gap-1 font-medium text-info">
      <span>{labels.useTemplateAction}</span>
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </span>
  </div>
);

const FolderTemplateCard = (p: FolderTemplateCardProps) => (
  <button
    type="button"
    data-slot="folders-overview-template-card"
    data-template-id={p.template.id}
    onClick={() => p.onUseTemplate?.(p.template)}
    className={foldersOverviewTemplateCardClass}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <span
        className={foldersOverviewToneVariants({
          tone: p.template.tone ?? "neutral",
          size: "sm",
        })}
        aria-hidden="true"
      >
        <FileStack className="size-4" />
      </span>
      {p.template.category && (
        <span className={foldersOverviewBadgeVariants({ kind: "category" })}>
          {p.template.category}
        </span>
      )}
    </div>
    <div className="min-w-0">
      <span className="block truncate text-sm font-semibold text-foreground">
        {p.template.title}
      </span>
      {p.template.description && (
        <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
          {p.template.description}
        </span>
      )}
    </div>
    <FolderTemplateFooter
      fileCount={p.template.fileCount}
      labels={p.labels}
      formatValue={p.formatValue}
    />
  </button>
);

const FoldersOverviewTemplatesSection = (p: FoldersOverviewTemplatesProps) => {
  if (p.templates.length === 0) return null;
  return (
    <section
      data-slot="folders-overview-templates"
      className="flex flex-col gap-3 border-t border-border pt-5"
    >
      <div className="min-w-0">
        <h2 className="m-0 text-sm font-semibold text-foreground">{p.labels.templatesHeading}</h2>
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">{p.labels.templatesSubtitle}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2 @[880px]:grid-cols-3">
        {p.templates.map((template) => (
          <FolderTemplateCard
            key={template.id}
            template={template}
            labels={p.labels}
            formatValue={p.formatValue}
            onUseTemplate={p.onUseTemplate}
          />
        ))}
      </div>
    </section>
  );
};
const useFoldersOverviewControls = <TSource,>(props: FoldersOverviewScreenProps<TSource>) => {
  const [activeTab, setActiveTab] = useFoldersOverviewControlledState(
    props.activeTab,
    props.defaultActiveTab ?? "all",
    props.onTabChange,
  );
  const [searchQuery, setSearchQuery] = useFoldersOverviewControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const [sortBy, setSortBy] = useFoldersOverviewControlledState(
    props.sortBy,
    props.defaultSortBy ?? "updated",
    props.onSortByChange,
  );
  const [viewMode, setViewMode] = useFoldersOverviewControlledState(
    props.viewMode,
    props.defaultViewMode ?? "grid",
    props.onViewModeChange,
  );
  const resetFilters = () => {
    setActiveTab("all");
    setSearchQuery("");
  };
  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    resetFilters,
  };
};

const useFoldersOverviewState = <TSource,>(props: FoldersOverviewScreenProps<TSource>) => {
  const adapted = useAdaptedData<FoldersOverviewScreenData, TSource>(props);
  const model = useMemo<FoldersOverviewScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<FoldersOverviewScreenLabels>(
    () => ({ ...DEFAULT_FOLDERS_OVERVIEW_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useFoldersOverviewControls(props);
  const folders = useMemo(() => model.folders ?? [], [model.folders]);
  const visibleFolders = useMemo(
    () =>
      filterAndSortOverviewFolders(
        folders,
        controls.activeTab,
        controls.searchQuery,
        controls.sortBy,
      ),
    [folders, controls.activeTab, controls.searchQuery, controls.sortBy],
  );
  return {
    model,
    labels,
    folders,
    visibleFolders,
    ...controls,
    resolvedStatus: resolveDataStatus(props.status, isFoldersOverviewDataEmpty(adapted)),
  };
};

type FoldersOverviewState<TSource> = ReturnType<typeof useFoldersOverviewState<TSource>>;

const FoldersOverviewBody = <TSource,>(p: {
  state: FoldersOverviewState<TSource>;
  props: FoldersOverviewScreenProps<TSource>;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={foldersOverviewScrollClass}
  >
    <FoldersOverviewHeader
      title={p.state.model.title}
      subtitle={p.state.model.subtitle}
      visibleCount={p.state.visibleFolders.length}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onCreateFolder={p.props.onCreateFolder}
    />
    <FoldersOverviewControls
      folders={p.state.folders}
      activeTab={p.state.activeTab}
      searchQuery={p.state.searchQuery}
      sortBy={p.state.sortBy}
      viewMode={p.state.viewMode}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onTabChange={p.state.setActiveTab}
      onSearchChange={p.state.setSearchQuery}
      onSortChange={p.state.setSortBy}
      onViewModeChange={p.state.setViewMode}
    />
    <FoldersOverviewCollection
      folders={p.state.visibleFolders}
      viewMode={p.state.viewMode}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onSelectFolder={p.props.onSelectFolder}
      onResetFilters={p.state.resetFilters}
    />
    <FoldersOverviewTemplatesSection
      templates={p.state.model.templates ?? []}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onUseTemplate={p.props.onUseTemplate}
    />
  </div>
);

export const FoldersOverviewScreen = <TSource = FoldersOverviewScreenData,>(
  props: FoldersOverviewScreenProps<TSource>,
) => {
  const s = useFoldersOverviewState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripFoldersOverviewProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="folders-overview-screen"
      className={cn(foldersOverviewRootVariants({ inShell }), !inShell && props.className)}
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
        <FoldersOverviewBody state={s} props={props} />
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
