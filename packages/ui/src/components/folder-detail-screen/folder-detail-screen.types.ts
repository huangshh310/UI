import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
