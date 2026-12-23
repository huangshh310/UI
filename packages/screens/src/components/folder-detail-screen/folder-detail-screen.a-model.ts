import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  FolderDetailFileAction,
  FolderDetailFileItem,
  FolderDetailFileKind,
  FolderDetailKindFilter,
  FolderDetailScreenBaseProps,
  FolderDetailScreenData,
  FolderDetailScreenLabels,
  FolderDetailSortBy,
} from "./folder-detail-screen.types.js";

export const FOLDER_DETAIL_KIND_FILTERS: readonly FolderDetailKindFilter[] = [
  "all",
  "doc",
  "sheet",
  "slide",
  "image",
  "code",
  "archive",
];

export const FOLDER_DETAIL_SORT_KEYS: readonly FolderDetailSortBy[] = ["updated", "name", "size"];

export const DEFAULT_FOLDER_DETAIL_LABELS: FolderDetailScreenLabels = {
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

export const mergeFolderDetailLabels = (
  custom?: Partial<FolderDetailScreenLabels>,
): FolderDetailScreenLabels => ({
  ...DEFAULT_FOLDER_DETAIL_LABELS,
  ...custom,
  kindLabels: {
    ...DEFAULT_FOLDER_DETAIL_LABELS.kindLabels,
    ...custom?.kindLabels,
  },
});

export const isFolderDetailDataEmpty = (data?: FolderDetailScreenData): boolean => {
  if (!data) return true;
  const hasName = Boolean(data.folderName?.trim());
  const hasCrumbs = (data.breadcrumbs?.length ?? 0) > 0;
  const hasFiles = (data.files?.length ?? 0) > 0;
  return !hasName && !hasCrumbs && !hasFiles;
};

export const isSafeFolderDetailUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const formatFolderDetailNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const getFolderDetailKindLabel = (
  kind: FolderDetailKindFilter,
  labels: FolderDetailScreenLabels,
): string => (kind === "all" ? labels.kindAll : labels.kindLabels[kind]);

export const getFolderDetailSortLabel = (
  sortBy: FolderDetailSortBy,
  labels: FolderDetailScreenLabels,
): string => {
  if (sortBy === "name") return labels.sortName;
  if (sortBy === "size") return labels.sortSize;
  return labels.sortUpdated;
};

export const isFolderDetailSortBy = (value: string): value is FolderDetailSortBy =>
  value === "updated" || value === "name" || value === "size";

export const resolveFileActionItems = (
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

export const countFilesByKind = (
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

export const filterAndSortDetailFiles = (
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

export const getVisibleDetailKinds = (
  files: readonly FolderDetailFileItem[],
): readonly FolderDetailKindFilter[] => {
  const present = new Set<FolderDetailFileKind>(files.map((file) => file.kind));
  return FOLDER_DETAIL_KIND_FILTERS.filter((kind) => kind === "all" || present.has(kind));
};

export const useFolderDetailControlledState = <T>(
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

export const stripFolderDetailProps = (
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
