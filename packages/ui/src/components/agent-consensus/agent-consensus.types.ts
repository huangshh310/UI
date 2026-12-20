/**
 * AgentConsensus 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface ConsensusAgent {
  id: string;
  name: string;
  color?: string;
}

export interface ConsensusOption {
  id: string;
  label: string;
  detail?: string;
  icon?: ReactNode;
}

export interface ConsensusVote {
  agent: string;
  option?: string;
  reason?: string;
}

export interface AgentConsensusData {
  agents: readonly ConsensusAgent[];
  options: readonly ConsensusOption[];
  votes: readonly ConsensusVote[];
  round?: number;
}

export interface AgentConsensusLabels extends DataStateLabels {
  defaultTitle: string;
  agentsList: string;
  optionsList: string;
  dissentList: string;
  thinking: string;
  voteCount: (formattedCount: string) => string;
  consensusReached: string;
  waitingAgents: string;
  noOptions: string;
  agreedRatio: (agreed: string, total: string) => string;
  noConsensus: string;
  answeredProgress: (answered: string, total: string, round?: number) => string;
  dissentPrefix: string;
}

export interface AgentConsensusBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  question?: ReactNode;
  quorum?: number;
  palette?: readonly string[];
  formatValue?: (count: number) => string;
  labels?: Partial<AgentConsensusLabels>;
  onOptionSelect?: (option: ConsensusOption) => void;
}

export type AgentConsensusProps<TSource = AgentConsensusData> = AgentConsensusBaseProps &
  DataSourceProps<AgentConsensusData, TSource>;
