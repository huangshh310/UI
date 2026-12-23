import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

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
