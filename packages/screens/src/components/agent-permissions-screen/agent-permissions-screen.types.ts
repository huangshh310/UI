import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AgentAutonomyLevel = "careful" | "balanced" | "hands_off";
export type AgentActionPolicy = "auto" | "ask" | "deny";
export type AgentAppConnectionStatus = "connected" | "restricted" | "paused";
export type AgentActionRiskLevel = "low" | "medium" | "high";

export interface AgentAutonomyOption {
  level: AgentAutonomyLevel;
  title: string;
  badge: string;
  description: string;
  behaviorSummary?: string;
}

export interface AgentPermissionRedLine {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  category?: string;
  locked?: boolean;
}

export interface AgentAppActionPermission {
  id: string;
  name: string;
  description: string;
  riskLevel?: AgentActionRiskLevel;
  policy: AgentActionPolicy;
}

export interface AgentConnectedApp {
  id: string;
  name: string;
  category: string;
  monogram?: string;
  accountLabel?: string;
  status: AgentAppConnectionStatus;
  lastUsedAt?: string;
  actions: readonly AgentAppActionPermission[];
}

export interface AgentPermissionsScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  autonomyLevel?: AgentAutonomyLevel;
  autonomyOptions?: readonly AgentAutonomyOption[];
  redLines: readonly AgentPermissionRedLine[];
  apps: readonly AgentConnectedApp[];
}

export interface AgentPermissionsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  autonomyLegend: string;
  carefulTitle: string;
  carefulBadge: string;
  carefulDescription: string;
  balancedTitle: string;
  balancedBadge: string;
  balancedDescription: string;
  handsOffTitle: string;
  handsOffBadge: string;
  handsOffDescription: string;
  connectedAppsHeading: string;
  connectedAppsCount: (count: string) => string;
  showAllAppsAction: string;
  appStatusConnected: string;
  appStatusRestricted: string;
  appStatusPaused: string;
  appActionSummary: (autoCount: string, askCount: string, denyCount: string) => string;
  redLinesHeading: string;
  redLinesBadge: string;
  redLinesSubtitle: string;
  redLinesActiveSummary: (active: string, total: string) => string;
  toggleRedLineAriaLabel: (title: string) => string;
  matrixHeading: string;
  matrixSubtitle: string;
  matrixFilteredBadge: (appName: string) => string;
  policyAuto: string;
  policyAsk: string;
  policyDeny: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  actionPolicyLegend: (appName: string, actionName: string) => string;
  colAction: string;
  colRisk: string;
  colPolicy: string;
  emptyAppsHint: string;
}

export interface AgentPermissionsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  autonomy?: AgentAutonomyLevel;
  defaultAutonomy?: AgentAutonomyLevel;
  focusedAppId?: string | null;
  defaultFocusedAppId?: string | null;
  redLineStates?: Readonly<Record<string, boolean>>;
  appActionPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  onChangeAutonomy?: (level: AgentAutonomyLevel) => void;
  onToggleRedLine?: (redLine: AgentPermissionRedLine, enabled: boolean) => void;
  onChangeAppAction?: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    policy: AgentActionPolicy,
  ) => void;
  onFocusApp?: (app: AgentConnectedApp | null) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentPermissionsScreenLabels>;
}

export type AgentPermissionsScreenProps<TSource = AgentPermissionsScreenData> =
  AgentPermissionsScreenBaseProps & DataSourceProps<AgentPermissionsScreenData, TSource>;
