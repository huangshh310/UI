import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AppDirectorySurface = "clean" | "classic";

export type AppDirectoryStatusFilter = "all" | "connected" | "disconnected";

export type AppDirectoryCategoryIcon =
  | "star"
  | "grid"
  | "analytics"
  | "automation"
  | "billing"
  | "communication"
  | "crm"
  | "design"
  | "development"
  | "docs"
  | "product"
  | "scheduling"
  | "storage";

export type AppDirectoryGlyphKind =
  | "chat-grid"
  | "doc-block"
  | "orbit-track"
  | "prism"
  | "git-node"
  | "ledger-bars"
  | "spark-bolt"
  | "crm-rings"
  | "video-cam"
  | "wave-chat"
  | "clock-ring"
  | "calendar-grid"
  | "flow-branch"
  | "funnel-bars"
  | "trend-line"
  | "receipt-check"
  | "cube-box"
  | "tri-drive"
  | "form-cursor"
  | "sprint-arrows"
  | "inbox-smile"
  | "sheet-cells";

export type AppDirectoryTileTone =
  "surface" | "ink" | "indigo" | "purple" | "orange" | "blue" | "sky" | "amber";

export interface AppDirectoryCategory {
  id: string;
  label: string;
  icon?: AppDirectoryCategoryIcon | ReactNode;
}

export interface AppDirectoryItem {
  id: string;
  name: string;
  vendor: string;
  description: string;
  categories: readonly string[];
  essential?: boolean;
  verified?: boolean;
  connected?: boolean;
  tileTone?: AppDirectoryTileTone;
  glyph?: AppDirectoryGlyphKind;
  icon?: ReactNode;
}

export interface AppDirectoryData {
  title?: ReactNode;
  subtitle?: ReactNode;
  learnMoreLabel?: string;
  learnMoreHref?: string;
  categories: readonly AppDirectoryCategory[];
  apps: readonly AppDirectoryItem[];
}

export interface AppDirectoryLabels extends DataStateLabels {
  regionLabel: string;
  windowBarTitle: string;
  categoriesNavLabel: string;
  defaultTitle: string;
  defaultSubtitle: string;
  learnMoreFallback: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  filterButtonLabel: string;
  filterAllLabel: string;
  filterConnectedLabel: string;
  filterDisconnectedLabel: string;
  verifiedLabel: string;
  connectLabel: string;
  connectingLabel: string;
  connectedLabel: string;
  disconnectLabel: string;
  discoverMoreTitle: string;
  viewAllLabel: string;
  emptyMatchText: string;
  clearFilterLabel: string;
  connectedCount: (count: number) => string;
  vendorPrefix: (vendor: string) => string;
  searchResultsHeading: (query: string) => string;
  discoverMoreCount: (count: number) => string;
  connectAria: (name: string) => string;
  disconnectAria: (name: string) => string;
}

export interface AppDirectoryBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: AppDirectorySurface;
  title?: ReactNode;
  subtitle?: ReactNode;
  activeCategory?: string;
  defaultCategory?: string;
  onCategoryChange?: (categoryId: string) => void;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  statusFilter?: AppDirectoryStatusFilter;
  defaultStatusFilter?: AppDirectoryStatusFilter;
  onStatusFilterChange?: (filter: AppDirectoryStatusFilter) => void;
  connectedIds?: readonly string[];
  defaultConnectedIds?: readonly string[];
  onConnectChange?: (appId: string, connected: boolean, app: AppDirectoryItem) => void;
  connectDelayMs?: number;
  onLearnMore?: () => void;
  label?: string;
  textLabels?: Partial<AppDirectoryLabels>;
}

export type AppDirectoryProps<TSource = AppDirectoryData> = AppDirectoryBaseProps &
  DataSourceProps<AppDirectoryData, TSource>;
