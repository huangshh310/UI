import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ResearchSidebarSurface = "clean" | "classic";

export type ResearchNavIcon = "sources" | "projects" | "alerts" | "notes" | "board" | "survey";

export type ResearchSourceTone = "brand" | "papers" | "web" | "dataset";

export interface ResearchBrand {
  name: string;
  logo?: ReactNode;
}

export interface ResearchPrimaryAction {
  label: string;
  shortcut?: string;
  busy?: boolean;
  onClick?: () => void;
}

export interface ResearchItemAction {
  label: string;
  onClick?: () => void;
}

export interface ResearchNavItem {
  id: string;
  label: string;
  icon?: ResearchNavIcon | ReactNode;
  agent?: boolean;
  busy?: boolean;
  meta?: number | string;
  badge?: number | string;
  shortcut?: string;
  action?: ResearchItemAction;
}

export interface ResearchNotebookGroup {
  label?: string;
  title: string;
  icon?: ReactNode;
  defaultOpen?: boolean;
  items: readonly ResearchNavItem[];
}

export interface ResearchHistoryItem {
  id: string;
  label: string;
  meta?: string;
}

export interface ResearchHistoryGroup {
  label?: string;
  items: readonly ResearchHistoryItem[];
  onShowAll?: () => void;
}

export interface ResearchSourceApp {
  id: string;
  label: string;
  tone?: ResearchSourceTone;
  icon?: ReactNode;
}

export interface ResearchSourcesSummary {
  count: number;
  label?: string;
  apps?: readonly ResearchSourceApp[];
  onClick?: () => void;
}

export interface ResearchModelOption {
  name: string;
  logo?: ReactNode;
  onClick?: () => void;
}

export interface ResearchUser {
  name: string;
  detail?: string;
  avatar?: string;
  onClick?: () => void;
}

export interface ResearchActiveMeta {
  kind: "nav" | "notebook" | "history";
  label: string;
}

export interface ResearchSidebarData {
  brand: ResearchBrand;
  primary?: ResearchPrimaryAction;
  nav: readonly ResearchNavItem[];
  notebook?: ResearchNotebookGroup;
  history?: ResearchHistoryGroup;
  sources?: ResearchSourcesSummary;
  model?: ResearchModelOption;
  user?: ResearchUser;
}

export interface ResearchSidebarLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  notebookRegionLabel: string;
  historyRegionLabel: string;
  collapseLabel: string;
  expandLabel: string;
  searchLabel: string;
  allResearchLabel: string;
  sourcesUnit: (count: number) => string;
  deepResearchLabel: string;
}

export interface ResearchSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  surface?: ResearchSidebarSurface;
  brand?: ResearchBrand;
  primary?: ResearchPrimaryAction;
  onSearch?: () => void;
  nav?: readonly ResearchNavItem[];
  notebook?: ResearchNotebookGroup;
  history?: ResearchHistoryGroup;
  sources?: ResearchSourcesSummary;
  model?: ResearchModelOption;
  deepResearch?: boolean;
  defaultDeepResearch?: boolean;
  onDeepResearchChange?: (enabled: boolean) => void;
  user?: ResearchUser;
  current?: string;
  defaultCurrent?: string;
  onSelect?: (id: string, meta: ResearchActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  labels?: Partial<ResearchSidebarLabels>;
}

export type ResearchSidebarProps<TSource = ResearchSidebarData> = ResearchSidebarBaseProps &
  DataSourceProps<ResearchSidebarData, TSource>;
