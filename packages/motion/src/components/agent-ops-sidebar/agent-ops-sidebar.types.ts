import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AgentOpsStyleVariant = "clean" | "classic";

export type AgentOpsHealthTone = "ok" | "warn" | "bad";

export type AgentOpsMarkTone = "blue" | "teal" | "purple" | "amber" | "green";

export type AgentOpsToolTone =
  "mail" | "crm" | "chat" | "billing" | "docs" | "code" | "webhook" | "db";

export type AgentOpsNavIcon =
  "search" | "agents" | "runs" | "approvals" | "schedules" | "folder" | "shield";

export interface AgentOpsToolItem {
  id: string;
  label: string;
  tone?: AgentOpsToolTone;
  icon?: ReactNode;
}

export interface AgentOpsNavItem {
  id: string;
  label: string;
  icon?: AgentOpsNavIcon | ReactNode;
  shortcut?: string;
  count?: number;
  badge?: boolean;
  selectable?: boolean;
}

export interface AgentOpsPinnedAgent {
  id: string;
  name: string;
  enabled: boolean;
  busy?: boolean;
  runsCount: number;
  markPattern?: readonly number[];
  markTone?: AgentOpsMarkTone;
  tools: readonly AgentOpsToolItem[];
}

export interface AgentOpsHourBucket {
  hour: number;
  label?: string;
  runs: number;
  hasRetry?: boolean;
  isCurrent?: boolean;
}

export interface AgentOpsActivitySummary {
  title?: string;
  healthLabel?: string;
  healthTone?: AgentOpsHealthTone;
  totalRuns?: number;
  retryCount?: number;
  buckets: readonly AgentOpsHourBucket[];
}

export interface AgentOpsUser {
  name: string;
  role: string;
  avatar?: string;
}

export interface AgentOpsWorkspace {
  name: string;
  logo?: ReactNode;
}

export interface AgentOpsActiveMeta {
  kind: "nav" | "agent";
  label: string;
}

export interface AgentOpsSidebarData {
  workspace: AgentOpsWorkspace;
  navItems: readonly AgentOpsNavItem[];
  pinnedAgents: readonly AgentOpsPinnedAgent[];
  activity?: AgentOpsActivitySummary;
  user?: AgentOpsUser;
}

export interface AgentOpsSidebarTextLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  collapseLabel: string;
  expandLabel: string;
  pinnedGroupLabel: string;
  filterAgentsLabel: string;
  activityGroupLabel: string;
  histogramLabel: string;
  nowSuffix: string;
  withRetriesLabel: string;
  noRetriesLabel: string;
  pausedLabel: string;
  runsUnit: string;
  retriesUnit: string;
  settingsLabel: string;
  toggleAgentLabel: (name: string, enabled: boolean) => string;
}

export interface AgentOpsSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  variant?: AgentOpsStyleVariant;
  workspace?: AgentOpsWorkspace;
  navItems?: readonly AgentOpsNavItem[];
  pinnedAgents?: readonly AgentOpsPinnedAgent[];
  activity?: AgentOpsActivitySummary;
  user?: AgentOpsUser;
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string, meta: AgentOpsActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  onToggleAgent?: (agentId: string, enabled: boolean) => void;
  onQuickFind?: () => void;
  onFilterAgents?: () => void;
  onWorkspaceClick?: () => void;
  onSettingsClick?: () => void;
  liveTicker?: boolean;
  liveIntervalMs?: number;
  label?: string;
  textLabels?: Partial<AgentOpsSidebarTextLabels>;
}

export type AgentOpsSidebarProps<TSource = AgentOpsSidebarData> = AgentOpsSidebarBaseProps &
  DataSourceProps<AgentOpsSidebarData, TSource>;
