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
import { FileType } from "@/components/ui/file-type";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowUpDown,
  ArrowUpRight,
  Folder,
  FolderSearch,
  LayoutGrid,
  List,
  Lock,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useMemo, useState } from "react";

export const foldersOverviewRootVariants = cva(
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

export const foldersOverviewScrollClass =
  "flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[720px]:px-8 @[720px]:py-7";

export const foldersOverviewPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewTabVariants = cva(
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

export const foldersOverviewViewBtnVariants = cva(
  "box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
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

export const foldersOverviewToneVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-lg",
  {
    variants: {
      tone: {
        primary: "bg-signal/12 text-signal",
        info: "bg-palette-blue/14 text-palette-blue",
        success: "bg-palette-green/14 text-palette-green",
        warning: "bg-palette-amber/16 text-palette-amber",
        signal: "bg-palette-purple/14 text-palette-purple",
        neutral: "bg-secondary text-muted-foreground",
      },
      size: {
        sm: "size-8",
        md: "size-9",
      },
    },
    defaultVariants: { tone: "primary", size: "md" },
  },
);

export const foldersOverviewCardClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none items-center gap-3 rounded-xl border-0 bg-card px-3.5 py-3 text-left shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.02)] transition-[background-color,box-shadow] duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 hover:shadow-[0_0_0_0.5px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.04)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewRowClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none items-center justify-between gap-3 border-0 bg-transparent px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewTemplateCardClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none flex-col gap-2 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        shared: "bg-signal/10 text-signal",
        archived: "bg-secondary text-muted-foreground",
        pinned: "bg-warning/14 text-warning",
        category: "bg-secondary text-muted-foreground",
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
  labels: FoldersOverviewScreenLabels;
}

const FoldersOverviewHeader = (p: FoldersOverviewHeaderProps) => (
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

interface FoldersOverviewControlsProps {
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

const FoldersOverviewControls = (p: FoldersOverviewControlsProps) => (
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
const FolderCollaboratorStack = (p: {
  collaborators?: readonly FoldersOverviewCollaborator[];
  labels: FoldersOverviewScreenLabels;
}) => {
  if (!p.collaborators || p.collaborators.length === 0) return null;
  const visible = p.collaborators.slice(0, 2);
  const extra = p.collaborators.length - visible.length;
  const names = p.collaborators.map((item) => item.name).join("、");
  return (
    <span
      aria-label={p.labels.collaboratorsAriaLabel(names)}
      title={names}
      className="inline-flex shrink-0 items-center -space-x-1"
    >
      {visible.map((member) => (
        <span
          key={member.id}
          className="inline-flex size-5 items-center justify-center rounded-full border border-card bg-secondary text-[9px] font-semibold text-secondary-foreground"
        >
          {getFolderCollaboratorInitials(member)}
        </span>
      ))}
      {extra > 0 && (
        <span className="inline-flex size-5 items-center justify-center rounded-full border border-card bg-muted font-mono text-[9px] font-medium text-muted-foreground">
          +{extra}
        </span>
      )}
    </span>
  );
};

const FolderGridCard = (p: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect?: (folder: FoldersOverviewFolderItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-card"
    data-folder-id={p.folder.id}
    onClick={() => p.onSelect?.(p.folder)}
    className={foldersOverviewCardClass}
  >
    <span
      className={foldersOverviewToneVariants({ tone: p.folder.tone ?? "primary", size: "md" })}
      aria-hidden="true"
    >
      <Folder className="size-4 fill-current/15" />
    </span>
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        <span className="truncate text-[12.5px] font-semibold text-foreground">
          {p.folder.name}
        </span>
        {p.folder.archived && (
          <span className={foldersOverviewBadgeVariants({ kind: "archived" })}>
            {p.labels.archivedBadge}
          </span>
        )}
      </div>
      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
        {p.folder.shared ? (
          <Users className="size-3 shrink-0" aria-hidden="true" />
        ) : (
          <Lock className="size-3 shrink-0" aria-hidden="true" />
        )}
        <span className="truncate">
          {p.folder.shared ? p.labels.sharedBadge : "私有"} ·{" "}
          {p.labels.filesCountLabel(formatFoldersOverviewNumber(p.folder.fileCount, p.formatValue))}
        </span>
      </div>
    </div>
    <FolderCollaboratorStack collaborators={p.folder.collaborators} labels={p.labels} />
  </button>
);

const FolderRowBadges = (p: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
}) => (
  <>
    {p.folder.shared && (
      <span className={foldersOverviewBadgeVariants({ kind: "shared" })}>
        {p.labels.sharedBadge}
      </span>
    )}
    {p.folder.archived && (
      <span className={foldersOverviewBadgeVariants({ kind: "archived" })}>
        {p.labels.archivedBadge}
      </span>
    )}
  </>
);

const FolderListRow = (p: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect?: (folder: FoldersOverviewFolderItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-row"
    data-folder-id={p.folder.id}
    onClick={() => p.onSelect?.(p.folder)}
    className={foldersOverviewRowClass}
  >
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span
        className={foldersOverviewToneVariants({ tone: p.folder.tone ?? "primary", size: "sm" })}
        aria-hidden="true"
      >
        <Folder className="size-3.5 fill-current/15" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[12.5px] font-semibold text-foreground">
            {p.folder.name}
          </span>
          <FolderRowBadges folder={p.folder} labels={p.labels} />
        </div>
        {p.folder.description && (
          <span className="block truncate text-[11.5px] text-muted-foreground">
            {p.folder.description}
          </span>
        )}
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-3.5 text-[11.5px] text-muted-foreground tabular-nums">
      <span className="hidden font-mono @[520px]:inline">
        {p.labels.filesCountLabel(formatFoldersOverviewNumber(p.folder.fileCount, p.formatValue))}
      </span>
      <FolderCollaboratorStack collaborators={p.folder.collaborators} labels={p.labels} />
      <span className="shrink-0">{p.folder.updatedAt}</span>
    </div>
  </button>
);

const FoldersFilteredEmpty = (p: { labels: FoldersOverviewScreenLabels; onReset: () => void }) => (
  <div
    data-slot="folders-overview-filtered-empty"
    className="box-border flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/30 px-4 py-10 text-center"
  >
    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
      <FolderSearch className="size-4" aria-hidden="true" />
    </span>
    <p className="m-0 text-[13px] font-semibold text-foreground">{p.labels.filteredEmptyTitle}</p>
    <p className="m-0 max-w-sm text-[12px] text-muted-foreground">
      {p.labels.filteredEmptyDescription}
    </p>
    <button
      type="button"
      onClick={p.onReset}
      className="box-border mt-1 cursor-pointer appearance-none rounded-lg border-0 bg-card px-3 py-1.5 text-[12px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {p.labels.resetFiltersAction}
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
      <div
        data-slot="folders-overview-list"
        className="divide-y divide-border/60 overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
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
      className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2 @[860px]:grid-cols-3"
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
const resolveTemplateFileType = (tone?: FoldersOverviewTone): string => {
  if (tone === "success") return "xlsx";
  if (tone === "info") return "docx";
  if (tone === "warning") return "pptx";
  if (tone === "signal") return "fig";
  if (tone === "neutral") return "md";
  return "pdf";
};

interface FoldersOverviewTemplatesProps {
  templates: readonly FoldersOverviewTemplateItem[];
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
}

const FolderTemplateCard = (p: {
  template: FoldersOverviewTemplateItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-template-card"
    data-template-id={p.template.id}
    onClick={() => p.onUseTemplate?.(p.template)}
    className={foldersOverviewTemplateCardClass}
  >
    <div
      aria-hidden="true"
      className="flex h-[126px] w-full items-center justify-center rounded-xl bg-secondary/45 shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) group-hover:bg-secondary/75"
    >
      <FileType type={resolveTemplateFileType(p.template.tone)} size="lg" />
    </div>
    <div className="min-w-0 px-0.5">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[12.5px] font-semibold text-foreground">
          {p.template.title}
        </span>
        <ArrowUpRight
          className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover:opacity-100"
          aria-hidden="true"
        />
      </div>
      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground tabular-nums">
        {[
          p.template.category,
          p.template.fileCount !== undefined
            ? p.labels.templateFilesCount(
                formatFoldersOverviewNumber(p.template.fileCount, p.formatValue),
              )
            : undefined,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </div>
  </button>
);

const FoldersOverviewTemplatesSection = (p: FoldersOverviewTemplatesProps) => {
  if (p.templates.length === 0) return null;
  return (
    <section data-slot="folders-overview-templates" className="flex flex-col gap-3 pt-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          <span>{p.labels.templatesHeading}</span>
          <span className="font-mono font-normal tabular-nums">
            {formatFoldersOverviewNumber(p.templates.length, p.formatValue)}
          </span>
        </div>
        <span className="hidden text-[11.5px] text-muted-foreground @[640px]:inline">
          {p.labels.templatesSubtitle}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 @[540px]:grid-cols-2 @[860px]:grid-cols-3">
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
      labels={p.state.labels}
    />
    <FoldersOverviewControls
      folders={p.state.folders}
      visibleCount={p.state.visibleFolders.length}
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
      onCreateFolder={p.props.onCreateFolder}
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
