import type { ComponentProps, ReactNode } from "react";
export interface LaneAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
}
export interface LaneTask {
  id: string;
  agentId: string;
  title: string;
  status: "done" | "running" | "waiting" | "failed";
  start: number;
  end?: number;
  handoffTo?: string;
  ask?: string;
  summary?: readonly string[] | string;
  tools?: readonly ReactNode[];
}
export interface AgentLanesProps extends Omit<ComponentProps<"section">, "children" | "title"> {
  agents: readonly LaneAgent[];
  tasks: readonly LaneTask[];
  span?: number;
  now?: number;
  title?: string;
  onApprove?: (task: LaneTask) => void;
  onReject?: (task: LaneTask) => void;
  onOpen?: (task: LaneTask) => void;
}
