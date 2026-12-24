import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AgentGroupSurface = "clean" | "classic";

export type GroupAgentState = "queued" | "working" | "done";

export interface GroupAgent {
  id: string;
  name: string;
  task?: string;
  state?: GroupAgentState;
  logo?: ReactNode;
  color?: string;
}

export interface GroupMessage {
  from: string;
  to: string;
  text: string;
}

export interface AgentGroupData {
  title: string;
  lead: GroupAgent;
  agents: readonly GroupAgent[];
  message?: GroupMessage;
}

export interface AgentGroupSummaryParams {
  title: string;
  leadName: string;
  total: number;
  working: number;
  done: number;
  expandAction: string;
}

export interface AgentGroupLabels extends DataStateLabels {
  collapseLabel: string;
  expandAction: string;
  leadSummary: (leadName: string, count: number) => string;
  workingBadge: (count: number) => string;
  emptyAgents: (leadName: string) => string;
  stateQueued: string;
  stateWorking: string;
  stateDone: string;
  collapsedAriaSummary: (params: AgentGroupSummaryParams) => string;
  messageDirectionLabel: (from: string, to: string) => string;
}

export interface AgentGroupBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  title?: string;
  lead?: GroupAgent;
  agents?: readonly GroupAgent[];
  message?: GroupMessage;
  max?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: AgentGroupSurface;
  labels?: Partial<AgentGroupLabels>;
}

export type AgentGroupProps<TSource = AgentGroupData> = AgentGroupBaseProps &
  DataSourceProps<AgentGroupData, TSource>;

export interface OpenPanelContext {
  idPrefix: string;
  labels: AgentGroupLabels;
  reducedMotion: boolean;
}
