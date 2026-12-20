import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AiAgentActivityType =
  | "thinking"
  | "searching"
  | "reading"
  | "writing"
  | "tool_execution"
  | "api_request"
  | "database_query"
  | "code_execution"
  | "completed"
  | "failed"
  | "cancelled";

export type AiAgentActivityStatus = "pending" | "running" | "success" | "error" | "cancelled";

export type AiAgentActivityVariant = "card" | "ghost" | "glass";

export interface AiAgentActivityDetails {
  input?: string | Record<string, unknown>;
  output?: string | Record<string, unknown>;
  codeSnippet?: string;
  language?: string;
}

export interface AiAgentActivityItemData {
  id: string;
  type: AiAgentActivityType;
  title: string;
  description?: string;
  status: AiAgentActivityStatus;
  duration?: string | number;
  timestamp?: string | number | Date;
  metadata?: Record<string, string | number | boolean>;
  details?: AiAgentActivityDetails;
}

export type AiAgentActivityData = readonly AiAgentActivityItemData[];

export interface AiAgentActivityLabels extends DataStateLabels {
  defaultTitle: string;
  running: string;
  completedSummary: (completed: number, total: number) => string;
  expandAll: string;
  collapseAll: string;
  inputLabel: string;
  codeLabel: string;
  outputLabel: string;
  refresh: string;
  typeLabels: Partial<Record<AiAgentActivityType, string>>;
}

export interface AiAgentActivityBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  isRunning?: boolean;
  variant?: AiAgentActivityVariant;
  compact?: boolean;
  showTypeBadge?: boolean;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  title?: ReactNode;
  agentName?: string;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  onItemSelect?: (item: AiAgentActivityItemData) => void;
  onRefresh?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AiAgentActivityLabels>;
  children?: ReactNode;
}

export type AiAgentActivityProps<TSource = AiAgentActivityData> = AiAgentActivityBaseProps &
  DataSourceProps<AiAgentActivityData, TSource>;

export interface AiAgentActivityHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode;
  agentName?: string;
  showControls?: boolean;
}

export interface AiAgentActivityTimelineProps extends ComponentProps<"div"> {}

export interface AiAgentActivityItemProps extends ComponentProps<"div"> {
  activity: AiAgentActivityItemData;
  isLast?: boolean;
}
