/**
 * AgentConsensus 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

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

export interface AgentConsensusProps extends Omit<ComponentProps<"section">, "children"> {
  agents: readonly ConsensusAgent[];
  options: readonly ConsensusOption[];
  votes: readonly ConsensusVote[];
  quorum?: number;
  round?: number;
  question?: string;
}
