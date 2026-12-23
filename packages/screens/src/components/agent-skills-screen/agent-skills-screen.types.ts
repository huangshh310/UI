import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AgentSkillsTab = "installed" | "discover";
export type AgentSkillRunStatus = "succeeded" | "running" | "failed";
export type AgentSkillPermissionRisk = "low" | "medium" | "high";

export interface AgentSkillPermission {
  id: string;
  name: string;
  scope?: string;
  riskLevel?: AgentSkillPermissionRisk;
}

export interface AgentSkillRunRecord {
  id: string;
  summary: string;
  timeLabel: string;
  durationLabel?: string;
  status: AgentSkillRunStatus;
}

export interface AgentSkillItem {
  id: string;
  name: string;
  monogram?: string;
  category: string;
  version?: string;
  author?: string;
  description: string;
  installed: boolean;
  enabled?: boolean;
  triggers: readonly string[];
  permissions: readonly AgentSkillPermission[];
  dependencies?: readonly string[];
  recentRuns?: readonly AgentSkillRunRecord[];
}

export interface AgentSkillsScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  skills: readonly AgentSkillItem[];
}

export interface AgentSkillsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  installedCountBadge: (count: string) => string;
  enabledCountBadge: (count: string) => string;
  tabsAriaLabel: string;
  tabInstalled: string;
  tabDiscover: string;
  searchLabel: string;
  searchPlaceholder: string;
  toggleSkillAriaLabel: (name: string) => string;
  selectSkillAriaLabel: (name: string) => string;
  installAction: string;
  installedActionLabel: string;
  installSkillAriaLabel: (name: string) => string;
  enabledLabel: string;
  disabledLabel: string;
  permissionsCountLabel: (count: string) => string;
  runsCountLabel: (count: string) => string;
  noMatchingSkills: string;
  drawerRegionLabel: string;
  drawerHeading: string;
  closeDrawerAriaLabel: string;
  triggersHeading: string;
  triggersSubtitle: string;
  permissionsHeading: string;
  dependenciesHeading: string;
  recentRunsHeading: string;
  emptyRunsHint: string;
  emptyDependenciesHint: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  runSucceeded: string;
  runRunning: string;
  runFailed: string;
}

export interface AgentSkillsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeTab?: AgentSkillsTab;
  defaultActiveTab?: AgentSkillsTab;
  searchQuery?: string;
  defaultSearchQuery?: string;
  selectedSkillId?: string | null;
  defaultSelectedSkillId?: string | null;
  enabledMap?: Readonly<Record<string, boolean>>;
  installedIds?: readonly string[];
  onTabChange?: (tab: AgentSkillsTab) => void;
  onSearchChange?: (query: string) => void;
  onSelectSkill?: (skill: AgentSkillItem | null) => void;
  onToggleSkill?: (skill: AgentSkillItem, enabled: boolean) => void;
  onInstallSkill?: (skill: AgentSkillItem) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentSkillsScreenLabels>;
}

export type AgentSkillsScreenProps<TSource = AgentSkillsScreenData> = AgentSkillsScreenBaseProps &
  DataSourceProps<AgentSkillsScreenData, TSource>;
