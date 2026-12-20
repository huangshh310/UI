import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type GraphStatus = "idle" | "working" | "waiting" | "error" | "done";

export type GraphNodeKind = "agent" | "tool" | "user";

export type GraphEdge = readonly [string, string];

export interface GraphNode {
  id: string;
  name: string;
  kind: GraphNodeKind;
  short?: string;
  icon?: ReactNode;
  detail?: string;
  status?: GraphStatus;
  doing?: string;
  cost?: number;
  lead?: boolean;
}

export interface GraphCall {
  id: string;
  from: string;
  to: string;
  at: number;
  status?: "pending" | "ok" | "error";
  label?: string;
  ms?: number;
}

export interface AgentGraphData {
  nodes: readonly GraphNode[];
  calls?: readonly GraphCall[];
  edges?: readonly GraphEdge[];
}

export interface AgentGraphLabels extends DataStateLabels {
  title: string;
  statusWorking: string;
  statusIdle: string;
  statusWaiting: string;
  statusError: string;
  statusDone: string;
  kindAgent: string;
  kindTool: string;
  kindUser: string;
  agentCount: (count: number) => string;
  toolCount: (count: number) => string;
  callsPerMinute: (count: number) => string;
  recentCallsCount: (count: number) => string;
  noticeLabel: (status: string, name: string) => string;
  detailLabel: (name: string) => string;
  closeDetail: string;
  noCalls: string;
  directionSent: string;
  directionReceived: string;
  callPending: string;
  callError: string;
  callDone: string;
  legendCall: string;
  legendResponse: string;
  legendWaiting: string;
  legendError: string;
  descriptionCost: (cost: string) => string;
  descriptionCallTarget: (targetName: string, count: number) => string;
}

export interface AgentGraphBaseProps
  extends Omit<ComponentProps<"article">, "children" | "onSelect" | "title">, DataStatusProps {
  title?: ReactNode;
  height?: number;
  now?: number;
  heatWindow?: number;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  onSelect?: (node: GraphNode | null) => void;
  formatValue?: (amount: number) => string;
  labels?: Partial<AgentGraphLabels>;
}

export type AgentGraphProps<TSource = AgentGraphData> = AgentGraphBaseProps &
  DataSourceProps<AgentGraphData, TSource>;
