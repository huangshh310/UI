import type { ComponentProps, ReactNode } from "react";
export type GraphStatus = "idle" | "working" | "waiting" | "error" | "done";
export interface GraphNode {
  id: string;
  name: string;
  kind: "agent" | "tool" | "user";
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
export interface AgentGraphProps extends Omit<
  ComponentProps<"section">,
  "children" | "onSelect" | "title"
> {
  nodes: readonly GraphNode[];
  calls?: readonly GraphCall[];
  edges?: readonly (readonly [string, string])[];
  height?: number;
  now?: number;
  heatWindow?: number;
  onSelect?: (node: GraphNode | null) => void;
  formatCost?: (amount: number) => string;
  title?: string;
}
