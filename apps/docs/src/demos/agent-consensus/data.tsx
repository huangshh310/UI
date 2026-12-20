import type {
  AgentConsensusData,
  ConsensusAgent,
  ConsensusOption,
  ConsensusVote,
} from "@matt-ui/ui";
import { Cloud, Columns3, Server } from "lucide-react";

export const STORAGE_AGENTS: ConsensusAgent[] = [
  { id: "architecture", name: "架构助手" },
  { id: "cost", name: "成本助手" },
  { id: "security", name: "安全助手" },
  { id: "data", name: "数据助手" },
  { id: "operations", name: "运维助手" },
];

export const STORAGE_OPTIONS: ConsensusOption[] = [
  { id: "column", label: "列式数据库", detail: "批量分析", icon: <Columns3 /> },
  { id: "local", label: "现有关系数据库", detail: "自行部署", icon: <Server /> },
  { id: "managed", label: "云数据仓库", detail: "托管服务", icon: <Cloud /> },
];

export const STORAGE_FIRST_ROUND: ConsensusVote[] = [
  { agent: "architecture", option: "column" },
  { agent: "cost", option: "local" },
  { agent: "security", option: "local", reason: "客户事件需要保留在现有私有网络内。" },
  { agent: "data", option: "column" },
  { agent: "operations", option: "managed" },
];

const changeVote = (votes: ConsensusVote[], id: string) =>
  votes.map((vote) => (vote.agent === id ? { agent: id, option: "column" } : vote));

const SECOND_ROUND = changeVote(STORAGE_FIRST_ROUND, "operations");

export const STORAGE_VOTE_FRAMES: ConsensusVote[][] = [
  ...STORAGE_FIRST_ROUND.map((_, i) => STORAGE_FIRST_ROUND.slice(0, i)),
  STORAGE_FIRST_ROUND,
  SECOND_ROUND,
  changeVote(SECOND_ROUND, "cost"),
];

export const QUORUM_CONSENSUS_DATA: AgentConsensusData = {
  agents: [
    { id: "dev", name: "研发助手" },
    { id: "qa", name: "测试助手" },
    { id: "ops", name: "运维助手" },
    { id: "risk", name: "风险评估" },
  ],
  options: [
    { id: "release", label: "全量发布", detail: "今天上线" },
    { id: "hold", label: "保留灰度", detail: "观察一天" },
  ],
  votes: [
    { agent: "dev", option: "release" },
    { agent: "qa", option: "release" },
    { agent: "ops", option: "release" },
    { agent: "risk", option: "hold" },
  ],
};

export interface ConsensusPollResponse {
  iteration: number;
  reviewers: { id: string; name: string }[];
  proposals: { key: string; title: string; summary: string }[];
  decisions: { reviewer_id: string; proposal_key: string; objection?: string }[];
}

export const CONSENSUS_POLL_RESPONSE: ConsensusPollResponse = {
  iteration: 2,
  reviewers: [
    { id: "arch", name: "Architecture" },
    { id: "perf", name: "Performance" },
    { id: "sec", name: "Security" },
    { id: "sre", name: "SRE" },
  ],
  proposals: [
    { key: "edge", title: "Edge cache", summary: "Sub-20ms p95" },
    { key: "origin", title: "Origin read replica", summary: "Strict consistency" },
  ],
  decisions: [
    { reviewer_id: "arch", proposal_key: "edge" },
    { reviewer_id: "perf", proposal_key: "edge" },
    { reviewer_id: "sre", proposal_key: "edge" },
    {
      reviewer_id: "sec",
      proposal_key: "origin",
      objection: "Requires signed cache invalidation audit logs.",
    },
  ],
};

export const toConsensusData = (res: ConsensusPollResponse): AgentConsensusData => ({
  round: res.iteration,
  agents: res.reviewers,
  options: res.proposals.map((p) => ({ id: p.key, label: p.title, detail: p.summary })),
  votes: res.decisions.map((d) => ({
    agent: d.reviewer_id,
    option: d.proposal_key,
    reason: d.objection,
  })),
});
