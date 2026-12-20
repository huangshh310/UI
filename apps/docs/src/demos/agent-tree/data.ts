import type { AgentTreeData, AgentTreeNode, AgentTreeStatus } from "@matt-ui/ui";

const buildResearcher = (startedAt: number): AgentTreeNode => ({
  id: "researcher",
  name: "Researcher",
  task: "对比五家竞品的定价方案。",
  model: "Sonnet 5.5",
  status: "done",
  cost: 0.29,
  started: startedAt + 2_000,
  ended: startedAt + 45_000,
  tools: 6,
  log: "researcher: 已输出 5 家竞品的分层对比表",
  children: [
    {
      id: "crawler",
      name: "Crawler",
      task: "抓取公开定价页面快照。",
      model: "GPT-5",
      status: "done",
      cost: 0.08,
      started: startedAt + 4_000,
      ended: startedAt + 30_000,
    },
    {
      id: "archiver",
      name: "Archiver",
      task: "归档证据截图到知识库。",
      model: "Sonnet 5.5",
      status: "queued",
      cost: 0,
    },
  ],
});

const buildWriter = (startedAt: number, costTick: number): AgentTreeNode => ({
  id: "writer",
  name: "Writer",
  task: "为三档方案撰写文案。",
  model: "Sonnet 5.5",
  status: "running",
  cost: 0.14 + costTick * 0.004,
  started: startedAt + 11_000,
  tools: 3,
  log: "writer: 正在改写专业版的功能列表",
});

const buildCoder = (startedAt: number, costTick: number): AgentTreeNode => ({
  id: "coder",
  name: "Coder",
  task: "实现结账页的升级核对清单。",
  model: "GPT-5",
  status: "running",
  cost: 0.35 + costTick * 0.006,
  started: startedAt + 18_000,
  tools: 5,
  log: "coder: checklist 组件单测通过，准备联调",
});

export const buildPricingTree = (startedAt: number, costTick: number): AgentTreeData => ({
  id: "orchestrator",
  name: "Orchestrator",
  role: "orchestrator",
  task: "周五前上线新的定价页。",
  model: "Opus 5.5",
  status: "running",
  cost: 0.69 + costTick * 0.01,
  started: startedAt,
  tools: 4,
  log: "orchestrator: 已回收竞品对比数据，等待文案与结项清单",
  children: [
    buildResearcher(startedAt),
    buildWriter(startedAt, costTick),
    buildCoder(startedAt, costTick),
  ],
});

export const STATIC_TREE: AgentTreeData = {
  id: "lead",
  name: "Release Lead",
  role: "orchestrator",
  task: "汇总版本变更并触发发布验证。",
  model: "Opus 5.5",
  status: "done",
  cost: 0.42,
  started: 0,
  ended: 48_000,
  children: [
    {
      id: "changelog",
      name: "Changelog Bot",
      task: "提取合并记录生成发布说明。",
      model: "Sonnet 5.5",
      status: "done",
      cost: 0.12,
      started: 2_000,
      ended: 18_000,
    },
    {
      id: "smoke",
      name: "Smoke Runner",
      task: "执行生产预检与回滚校验。",
      model: "GPT-5",
      status: "done",
      cost: 0.18,
      started: 19_000,
      ended: 44_000,
    },
  ],
};

/** 模拟后端编排接口返回的原始节点结构 */
export interface WorkflowNodeResponse {
  nodeId: string;
  agentName: string;
  objective: string;
  modelId?: string;
  state: AgentTreeStatus;
  usdCost: number;
  lastLine?: string;
  subtasks?: WorkflowNodeResponse[];
}

export const WORKFLOW_GRAPH_RESPONSE: WorkflowNodeResponse = {
  nodeId: "wf-root",
  agentName: "Coordinator",
  objective: "Audit production alerts and prepare remediation PR",
  modelId: "claude-opus",
  state: "done",
  usdCost: 0.54,
  lastLine: "All remediation steps verified",
  subtasks: [
    {
      nodeId: "wf-logs",
      agentName: "Log Analyzer",
      objective: "Correlate 5xx spikes with recent deploys",
      modelId: "claude-sonnet",
      state: "done",
      usdCost: 0.19,
    },
    {
      nodeId: "wf-patch",
      agentName: "Patcher",
      objective: "Restore rate-limiter fallback threshold",
      modelId: "gpt-5",
      state: "done",
      usdCost: 0.27,
      lastLine: "PR #418 opened with 12 passing tests",
    },
  ],
};

export const toAgentTreeData = (node: WorkflowNodeResponse): AgentTreeData => ({
  id: node.nodeId,
  name: node.agentName,
  task: node.objective,
  model: node.modelId,
  status: node.state,
  cost: node.usdCost,
  log: node.lastLine,
  children: node.subtasks?.map(toAgentTreeData),
});
