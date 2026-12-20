import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentConsensusLabels } from "./agent-consensus.types.js";

export const DEFAULT_AGENT_CONSENSUS_LABELS: AgentConsensusLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无投票数据",
  defaultTitle: "共识",
  agentsList: "智能体",
  optionsList: "候选方案",
  dissentList: "异议",
  thinking: "思考中",
  voteCount: (count) => `${count} 票`,
  consensusReached: "达成共识",
  waitingAgents: "等待智能体加入",
  noOptions: "暂无候选方案",
  agreedRatio: (agreed, total) => `${agreed}/${total} 赞同`,
  noConsensus: "未达成共识",
  answeredProgress: (answered, total, round) =>
    `${round === undefined ? "" : `第 ${round} 轮 · `}${answered}/${total} 已回答`,
  dissentPrefix: "持异议：",
};
