import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AgentActivityApprovalMode = "auto" | "approved" | "policy";
export type AgentActivityApprovalFilter = AgentActivityApprovalMode | "all";

export interface AgentActivityScreenEntry {
  id: string;
  dateGroup: string;
  dateOrder?: number;
  timeLabel: string;
  summary: string;
  detail?: string;
  appId: string;
  appName: string;
  appMonogram?: string;
  targetLabel?: string;
  approvalMode: AgentActivityApprovalMode;
  approverName: string;
  agentName?: string;
  canUndo?: boolean;
  undoWindowLabel?: string;
  undone?: boolean;
  undoneAt?: string;
}

export interface AgentActivityScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  entries: readonly AgentActivityScreenEntry[];
}

export interface AgentActivityScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  totalCountBadge: (count: string) => string;
  undoableCountBadge: (count: string) => string;
  undoneCountBadge: (count: string) => string;
  searchLabel: string;
  searchPlaceholder: string;
  approvalFilterLegend: string;
  approvalAll: string;
  approvalAuto: string;
  approvalApproved: string;
  approvalPolicy: string;
  appFilterLegend: string;
  appAll: string;
  approverPrefix: string;
  agentPrefix: string;
  undoAction: string;
  undoActivityAriaLabel: (summary: string) => string;
  undoneStatusLabel: string;
  undoneJustNowLabel: string;
  nonUndoableLabel: string;
  groupCountLabel: (count: string) => string;
  noMatchingEntries: string;
}

export interface AgentActivityScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  searchQuery?: string;
  defaultSearchQuery?: string;
  selectedAppId?: string;
  defaultSelectedAppId?: string;
  selectedApprovalMode?: AgentActivityApprovalFilter;
  defaultSelectedApprovalMode?: AgentActivityApprovalFilter;
  undoneIds?: readonly string[];
  onSearchChange?: (query: string) => void;
  onAppFilterChange?: (appId: string) => void;
  onApprovalModeChange?: (mode: AgentActivityApprovalFilter) => void;
  onUndoActivity?: (entry: AgentActivityScreenEntry) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentActivityScreenLabels>;
}

export type AgentActivityScreenProps<TSource = AgentActivityScreenData> =
  AgentActivityScreenBaseProps & DataSourceProps<AgentActivityScreenData, TSource>;
