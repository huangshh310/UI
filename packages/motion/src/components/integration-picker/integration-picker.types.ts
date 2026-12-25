import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type IntegrationTone = "brand" | "light" | "ink";

export type IntegrationActionMode = "explore" | "connect";

export type IntegrationPickerSurface = "clean" | "classic";

export interface IntegrationItem {
  id: string;
  name: string;
  domain: string;
  category: string;
  description: string;
  features: readonly string[];
  connected?: boolean;
  tone?: IntegrationTone;
  color?: string;
  icon?: ReactNode;
}

export interface IntegrationPickerData {
  integrations: readonly IntegrationItem[];
  appName?: string;
  appIcon?: ReactNode;
}

export interface IntegrationPickerLabels extends DataStateLabels {
  defaultTitle: string;
  contextPill: string;
  backAria: string;
  searchPlaceholder: string;
  searchAria: string;
  listAria: string;
  connectedGroup: string;
  availableGroup: string;
  connectedBadge: string;
  noMatches: (query: string) => string;
  emptySelection: string;
  exploreAction: string;
  connectAction: string;
  disconnectAction: string;
  toggleAria: (name: string) => string;
  connectedCount: (connected: number, total: number) => string;
  moveHint: string;
  switchHint: string;
}

export interface IntegrationPickerBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children" | "onToggle">, DataStatusProps {
  title?: ReactNode;
  selectedId?: string;
  defaultSelected?: string;
  onSelectChange?: (id: string) => void;
  onToggle?: (id: string, connected: boolean) => void;
  onExplore?: (id: string) => void;
  onBack?: () => void;
  onClose?: () => void;
  action?: IntegrationActionMode;
  surface?: IntegrationPickerSurface;
  labels?: Partial<IntegrationPickerLabels>;
}

export type IntegrationPickerProps<TSource = IntegrationPickerData> = IntegrationPickerBaseProps &
  DataSourceProps<IntegrationPickerData, TSource>;
