import type { ComponentProps, ReactNode } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type IntegrationConnectionStatus = "connected" | "disconnected" | "attention";
export type IntegrationTone = "primary" | "info" | "success" | "warning" | "signal" | "neutral";

export interface IntegrationCategoryOption {
  id: string;
  label: string;
}

export interface IntegrationAppItem {
  id: string;
  name: string;
  monogram?: string;
  icon?: ReactNode;
  tone?: IntegrationTone;
  categoryId: string;
  categoryLabel: string;
  description: string;
  status: IntegrationConnectionStatus;
  accountHint?: string;
  docsUrl?: string;
  docsLabel?: string;
}

export interface IntegrationsScreenData {
  title?: string;
  subtitle?: string;
  categories?: readonly IntegrationCategoryOption[];
  integrations?: readonly IntegrationAppItem[];
}

export interface IntegrationsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  connectedSummary: (connected: string, total: string) => string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearchLabel: string;
  categoryGroupLabel: string;
  categoryAllLabel: string;
  statusConnected: string;
  statusDisconnected: string;
  statusAttention: string;
  connectAction: string;
  configureAction: string;
  disconnectAction: string;
  docsLinkLabel: string;
  blockedDocsNotice: string;
  filteredEmptyTitle: string;
  filteredEmptyDescription: string;
  resetFiltersAction: string;
}

export interface IntegrationsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeCategory?: string;
  defaultActiveCategory?: string;
  onCategoryChange?: (categoryId: string) => void;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  connectedIds?: readonly string[];
  defaultConnectedIds?: readonly string[];
  onConnectedIdsChange?: (ids: string[]) => void;
  onConnect?: (item: IntegrationAppItem) => void;
  onConfigure?: (item: IntegrationAppItem) => void;
  onDisconnect?: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<IntegrationsScreenLabels>;
}

export type IntegrationsScreenProps<TSource = IntegrationsScreenData> =
  IntegrationsScreenBaseProps & DataSourceProps<IntegrationsScreenData, TSource>;
