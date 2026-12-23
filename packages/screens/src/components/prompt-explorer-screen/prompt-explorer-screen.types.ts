import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type PromptExplorerBrowseView = "split" | "popular" | "rising";

export interface PromptExplorerRegionOption {
  id: string;
  label: string;
  code?: string;
}

export interface PromptExplorerModelOption {
  id: string;
  label: string;
  badge?: string;
}

export interface PromptExplorerTrendPoint {
  month: string;
  volume: number;
}

export interface PromptExplorerItem {
  id: string;
  prompt: string;
  monthlyVolume: number;
  growthPercent: number;
  intent?: string;
  category?: string;
  regionId?: string;
  modelId?: string;
  bookmarked?: boolean;
  monthlyTrend?: readonly PromptExplorerTrendPoint[];
}

export interface PromptExplorerAnalyzePayload {
  query: string;
  region: string;
  model: string;
}

export interface PromptExplorerScreenData {
  title?: string;
  subtitle?: string;
  badge?: string;
  initialQuery?: string;
  regions?: readonly PromptExplorerRegionOption[];
  models?: readonly PromptExplorerModelOption[];
  defaultRegion?: string;
  defaultModel?: string;
  relatedPrompts?: readonly PromptExplorerItem[];
  popularPrompts?: readonly PromptExplorerItem[];
  risingPrompts?: readonly PromptExplorerItem[];
}

export interface PromptExplorerScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  defaultBadge: string;
  searchInputLabel: string;
  searchInputPlaceholder: string;
  regionFilterLabel: string;
  modelFilterLabel: string;
  analyzeAction: string;
  relatedHeading: string;
  relatedActiveTopic: (topic: string) => string;
  relatedCountSummary: (count: string) => string;
  monthlyVolumeLabel: string;
  trendBarLabel: (prompt: string, volume: string) => string;
  inspectPromptAction: string;
  inspectPromptAriaLabel: (prompt: string) => string;
  relatedEmptyHint: string;
  resetFiltersAction: string;
  browseTabsLabel: string;
  viewSplitTab: string;
  viewPopularTab: string;
  viewRisingTab: string;
  popularHeading: string;
  popularSubtitle: string;
  risingHeading: string;
  risingSubtitle: string;
  fillSearchAction: string;
  fillSearchAriaLabel: (prompt: string) => string;
  bookmarkAction: string;
  unbookmarkAction: string;
  bookmarkAriaLabel: (prompt: string, bookmarked: boolean) => string;
  bookmarkedCountSummary: (count: string) => string;
  listEmptyHint: string;
}

export interface PromptExplorerScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  query?: string;
  defaultQuery?: string;
  selectedRegion?: string;
  defaultSelectedRegion?: string;
  selectedModel?: string;
  defaultSelectedModel?: string;
  browseView?: PromptExplorerBrowseView;
  defaultBrowseView?: PromptExplorerBrowseView;
  selectedPromptId?: string;
  defaultSelectedPromptId?: string;
  bookmarkedIds?: readonly string[];
  defaultBookmarkedIds?: readonly string[];
  onQueryChange?: (query: string) => void;
  onRegionChange?: (regionId: string) => void;
  onModelChange?: (modelId: string) => void;
  onBrowseViewChange?: (view: PromptExplorerBrowseView) => void;
  onAnalyzePrompt?: (payload: PromptExplorerAnalyzePayload) => void;
  onInspectPrompt?: (item: PromptExplorerItem) => void;
  onBookmarkPrompt?: (item: PromptExplorerItem, bookmarked: boolean) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<PromptExplorerScreenLabels>;
}

export type PromptExplorerScreenProps<TSource = PromptExplorerScreenData> =
  PromptExplorerScreenBaseProps & DataSourceProps<PromptExplorerScreenData, TSource>;
