import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AgentIssuePriority = "urgent" | "high" | "medium" | "low";

export type AgentIssueRefKind = "pr" | "merged" | "branch";

export type AgentIssueStackVariant = "stack" | "cycle";

export interface AgentIssueRef {
  kind: AgentIssueRefKind;
  label: string;
}

export interface AgentIssueDiff {
  add: number;
  del: number;
}

export interface AgentIssueOwner {
  id: string;
  name: string;
  color?: string;
  working?: boolean;
}

export interface AgentIssue {
  id: string;
  title: string;
  text?: string;
  icon?: ReactNode;
  color?: string;
  time?: string;
  ref?: AgentIssueRef;
  priority?: AgentIssuePriority;
  users?: number;
  diff?: AgentIssueDiff;
  owner?: AgentIssueOwner;
}

export type AgentIssueStackItem = AgentIssue;

export type AgentIssueStackData = readonly AgentIssue[];

export interface AgentIssueStackLabels extends DataStateLabels {
  regionLabel: string;
  carouselRoleDescription: string;
  slideRoleDescription: string;
  slideLabel: (position: number, total: number, title: string) => string;
  previousIssue: string;
  nextIssue: string;
  priorityLabel: string;
  priorityTitle: (level: string) => string;
  priorityUrgent: string;
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  impactUsersTitle: (count: string) => string;
  impactUsersPrefix: string;
  diffTitle: (add: string, del: string) => string;
  diffPrefix: string;
  ownerWorking: (name: string) => string;
}

export interface AgentIssueStackBaseProps
  extends Omit<ComponentProps<"section">, "children" | "onChange" | "title">, DataStatusProps {
  title?: ReactNode;
  variant?: AgentIssueStackVariant;
  autoPlay?: boolean;
  interval?: number;
  label?: string;
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  onChange?: (issue: AgentIssue, index: number) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentIssueStackLabels>;
}

export type AgentIssueStackProps<TSource = AgentIssueStackData> = AgentIssueStackBaseProps &
  DataSourceProps<AgentIssueStackData, TSource>;
