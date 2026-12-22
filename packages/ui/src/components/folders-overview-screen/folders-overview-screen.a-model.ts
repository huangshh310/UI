import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  FoldersOverviewCollaborator,
  FoldersOverviewFolderItem,
  FoldersOverviewScreenBaseProps,
  FoldersOverviewScreenData,
  FoldersOverviewScreenLabels,
  FoldersOverviewSortBy,
  FoldersOverviewTab,
} from "./folders-overview-screen.types.js";

export const FOLDERS_OVERVIEW_TAB_KEYS: readonly FoldersOverviewTab[] = [
  "all",
  "shared",
  "recent",
  "archived",
];

export const FOLDERS_OVERVIEW_SORT_KEYS: readonly FoldersOverviewSortBy[] = [
  "updated",
  "name",
  "count",
];

export const DEFAULT_FOLDERS_OVERVIEW_LABELS: FoldersOverviewScreenLabels = {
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

export const isFoldersOverviewDataEmpty = (data?: FoldersOverviewScreenData): boolean => {
  if (!data) return true;
  const folderLen = data.folders?.length ?? 0;
  const templateLen = data.templates?.length ?? 0;
  return folderLen === 0 && templateLen === 0;
};

export const formatFoldersOverviewNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const getFolderCollaboratorInitials = (collab: FoldersOverviewCollaborator): string => {
  if (collab.initials) return collab.initials.slice(0, 2).toUpperCase();
  const trimmed = collab.name.trim();
  return trimmed ? trimmed.slice(0, 2).toUpperCase() : "成员";
};

export const matchesFolderOverviewTab = (
  folder: FoldersOverviewFolderItem,
  tab: FoldersOverviewTab,
): boolean => {
  if (tab === "archived") return Boolean(folder.archived);
  if (folder.archived) return false;
  if (tab === "shared") return Boolean(folder.shared || (folder.collaborators?.length ?? 0) > 1);
  if (tab === "recent") return Boolean(folder.recent);
  return true;
};

export const countFoldersForTab = (
  folders: readonly FoldersOverviewFolderItem[],
  tab: FoldersOverviewTab,
): number => folders.filter((item) => matchesFolderOverviewTab(item, tab)).length;

export const getFoldersOverviewTabLabel = (
  tab: FoldersOverviewTab,
  labels: FoldersOverviewScreenLabels,
): string => {
  if (tab === "shared") return labels.tabShared;
  if (tab === "recent") return labels.tabRecent;
  if (tab === "archived") return labels.tabArchived;
  return labels.tabAll;
};

export const getFoldersOverviewSortLabel = (
  sortBy: FoldersOverviewSortBy,
  labels: FoldersOverviewScreenLabels,
): string => {
  if (sortBy === "name") return labels.sortName;
  if (sortBy === "count") return labels.sortCount;
  return labels.sortUpdated;
};

export const isFoldersOverviewSortBy = (value: string): value is FoldersOverviewSortBy =>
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

export const filterAndSortOverviewFolders = (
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

export const useFoldersOverviewControlledState = <T>(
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

export const stripFoldersOverviewProps = (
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
