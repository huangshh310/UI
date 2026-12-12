/**
 * AgentCrew 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export interface CrewAgent {
  id: string;
  name: string;
  status: "active" | "idle" | "paused" | "waiting" | "done" | "failed";
  activity: string;
  context?: number;
  contextLimit?: number;
  model?: string;
  modelLogo?: ReactNode;
  logo?: ReactNode;
  task?: string;
  tools?: readonly { name: string; logo: ReactNode }[];
  last?: { from: string; text: string };
  started?: number;
  ended?: number;
  cost?: number;
  children?: readonly CrewAgent[];
}

export type CrewAction = "message" | "pause" | "stop" | "resume" | "approve" | "decline" | "retry";
export interface CrewHandoff {
  id: string;
  from: string;
  to: string;
  label?: string;
}
export interface CrewProject {
  id: string;
  name: string;
  working?: number;
  needsYou?: number;
}

export interface AgentCrewProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  root: CrewAgent;
  projects?: readonly CrewProject[];
  project?: string;
  onProjectChange?: (id: string) => void;
  handoffs?: readonly CrewHandoff[];
  onSteer?: (agent: CrewAgent, action: CrewAction, message?: string) => void;
  onSelect?: (agent: CrewAgent) => void;
  formatCost?: (amount: number) => string;
}
