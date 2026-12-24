import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AutomationSidebarSurface = "clean" | "classic";

export type AutomationRunStatus = "ok" | "failed" | "skipped" | "running";

export type AutomationAppTone =
  "mail" | "crm" | "billing" | "chat" | "docs" | "calendar" | "sheet" | "webhook" | "code" | "db";

export type AutomationNavIcon = "home" | "workflows" | "runs" | "connections" | "templates";

export interface AutomationWorkspace {
  name: string;
  logo?: ReactNode;
  plan?: string;
  onSwitch?: () => void;
}

export interface AutomationCreateAction {
  label: string;
  onClick?: () => void;
}

export interface AutomationNavItem {
  id: string;
  label: string;
  icon?: AutomationNavIcon | ReactNode;
  meta?: number | string;
  badge?: number | string;
  live?: boolean;
}

export interface AutomationAppTile {
  id: string;
  label: string;
  tone?: AutomationAppTone;
  icon?: ReactNode;
}

export interface AutomationWorkflowItem {
  id: string;
  label: string;
  apps?: readonly AutomationAppTile[];
  agent?: boolean;
  markPattern?: readonly number[];
  runs?: readonly string[];
  paused?: boolean;
}

export interface AutomationFlowsGroup {
  label?: string;
  items: readonly AutomationWorkflowItem[];
  onAdd?: () => void;
}

export interface AutomationUsageMeter {
  label: string;
  used: number;
  limit: number;
  detail?: string;
  action?: {
    label: string;
    onClick?: () => void;
  };
}

export interface AutomationUser {
  name: string;
  detail?: string;
  avatar?: string;
  onSettings?: () => void;
}

export interface AutomationActiveMeta {
  kind: "nav" | "flow";
  label: string;
}

export interface AutomationSidebarData {
  workspace: AutomationWorkspace;
  create?: AutomationCreateAction;
  nav: readonly AutomationNavItem[];
  flows?: AutomationFlowsGroup;
  usage?: AutomationUsageMeter;
  user?: AutomationUser;
}

export interface AutomationSidebarLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  collapseLabel: string;
  expandLabel: string;
  searchLabel: string;
  flowsGroupLabel: string;
  addFlowLabel: string;
  runningNowLabel: string;
  pausedLabel: string;
  lastRunsPrefix: string;
  runOkUnit: string;
  runFailedUnit: string;
  runSkippedUnit: string;
  runRunningUnit: string;
  settingsLabel: string;
  workspaceSwitchLabel: string;
}

export interface AutomationSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  surface?: AutomationSidebarSurface;
  workspace?: AutomationWorkspace;
  create?: AutomationCreateAction;
  onSearch?: () => void;
  nav?: readonly AutomationNavItem[];
  flows?: AutomationFlowsGroup;
  usage?: AutomationUsageMeter;
  user?: AutomationUser;
  current?: string;
  defaultCurrent?: string;
  onSelect?: (id: string, meta: AutomationActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  labels?: Partial<AutomationSidebarLabels>;
}

export type AutomationSidebarProps<TSource = AutomationSidebarData> = AutomationSidebarBaseProps &
  DataSourceProps<AutomationSidebarData, TSource>;
