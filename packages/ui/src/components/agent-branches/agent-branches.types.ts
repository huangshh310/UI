/**
 * AgentBranches 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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

export interface AgentBranchesData {
  agents: readonly BranchAgent[];
  tasks: readonly BranchTask[];
  duration?: number;
}

export interface AgentBranchesLabels extends DataStateLabels {
  defaultTitle: string;
  play: string;
  pause: string;
  completed: string;
  working: string;
  mainAgentWorking: string;
  subAgentsWorking: (count: number) => string;
  contextHeading: string;
  windowLimit: (formattedLimit: string) => string;
  now: string;
  notStarted: string;
  failed: string;
  overLimit: string;
  tokenUsage: (used: string, limit: string, over: boolean) => string;
  agentButtonLabel: (name: string, done: boolean) => string;
  runCompleted: string;
  joinCompleted: (count: number) => string;
}

export interface AgentBranchesBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  window?: number;
  time?: number;
  defaultTime?: number;
  onTimeChange?: (seconds: number) => void;
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  selectedAgentId?: string | null;
  defaultSelectedAgentId?: string | null;
  onSelectedAgentChange?: (agentId: string | null) => void;
  contextLimit?: number;
  speed?: number;
  formatValue?: (tokens: number) => string;
  labels?: Partial<AgentBranchesLabels>;
}

export type AgentBranchesProps<TSource = AgentBranchesData> = AgentBranchesBaseProps &
  DataSourceProps<AgentBranchesData, TSource>;
