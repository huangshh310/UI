/**
 * AgentBranches 的类型定义。
 */
import type { ComponentProps } from "react";

export type BranchTone = "blue" | "violet" | "teal" | "orange" | "pink" | "green";

export interface BranchAgent {
  id: string;
  name: string;
  parent?: string;
  start?: number;
  end?: number;
  tone?: BranchTone;
  base?: number;
  summary?: number;
}

export interface BranchTask {
  id: string;
  agent: string;
  label: string;
  start: number;
  end: number;
  failed?: boolean;
  tool?: string;
  tokens?: number;
}

export interface AgentBranchesProps extends Omit<ComponentProps<"div">, "children"> {
  agents: readonly BranchAgent[];
  tasks: readonly BranchTask[];
  duration?: number;
  window?: number;
  startAt?: number;
  contextLimit?: number;
  speed?: number;
  autoPlay?: boolean;
  onTime?: (seconds: number) => void;
}
