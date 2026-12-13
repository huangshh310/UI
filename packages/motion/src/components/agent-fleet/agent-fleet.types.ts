import type { ComponentProps, ReactNode } from "react";
export type FleetStatus = "queued" | "running" | "waiting" | "done" | "failed" | "stopped";
export type FleetAction = "approve" | "reject" | "retry" | "dismiss";
export interface FleetStep {
  title: string;
  status?: FleetStatus;
  tool?: ReactNode;
  took?: number | string;
}
export interface FleetAgent {
  id: string;
  name: string;
  task: string;
  model?: string;
  avatar?: ReactNode;
  tools?: readonly ReactNode[];
  status: FleetStatus;
  steps?: readonly FleetStep[];
  cost?: number;
  started?: number;
  ended?: number;
  children?: readonly FleetAgent[];
  ask?: string;
  error?: string;
}
export interface AgentFleetProps extends Omit<
  ComponentProps<"section">,
  "title" | "onSelect" | "children"
> {
  agents: readonly FleetAgent[];
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (id: string | null) => void;
  onResolve?: (agent: FleetAgent, action: FleetAction) => void;
  onSelect?: (agent: FleetAgent) => void;
  now?: number;
  formatCost?: (amount: number) => string;
  title?: string;
}
