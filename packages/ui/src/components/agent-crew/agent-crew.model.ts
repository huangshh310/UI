import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentCrewLabels,
  CrewAction,
  CrewAgent,
  CrewAgentStatus,
} from "./agent-crew.types.js";

const ACTION_ANNOUNCEMENT: Record<CrewAction, string> = {
  message: "已发送消息",
  pause: "已暂停",
  stop: "已停止",
  resume: "已继续",
  approve: "已批准",
  decline: "已拒绝",
  retry: "已重试",
};

export const DEFAULT_AGENT_CREW_LABELS: AgentCrewLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "智能体团队",
  statusActive: "工作中",
  statusIdle: "空闲",
  statusPaused: "已暂停",
  statusWaiting: "待确认",
  statusDone: "已完成",
  statusFailed: "失败",
  actionPause: "暂停",
  actionStop: "停止",
  actionResume: "继续",
  actionApprove: "批准",
  actionDecline: "拒绝",
  actionRetry: "重试",
  announcedAction: (agentName, action) => `${agentName}：${ACTION_ANNOUNCEMENT[action]}`,
  announcedHandoff: (from, to, label) => `${from} 交给 ${to}${label ? `：${label}` : ""}`,
  switchProject: (name) => `切换项目：${name}`,
  workingCount: (count) => `${count} 名工作中`,
  needsYouCount: (count) => `${count} 名待处理`,
  totalCount: (count) => `共 ${count} 名`,
  projectWorking: (count) => `${count} 工作中`,
  projectNeedsYou: (count) => `${count} 待处理`,
  contextSr: (percent, hasLimit) => `上下文 ${hasLimit ? `${percent}%，` : ""}`,
  closeDetail: "关闭详情",
  assignedTaskSr: "指派任务：",
  elapsed: "耗时",
  cost: "费用",
  tokens: "Token",
  tools: "工具",
  lastHandoff: "上次交接",
  sendMessage: "发消息",
  messageLabel: "消息",
  messagePlaceholder: "输入消息…",
  send: "发送",
  emptyValue: "—",
};

export const crewStatusLabel = (status: CrewAgentStatus, labels: AgentCrewLabels) =>
  ({
    active: labels.statusActive,
    idle: labels.statusIdle,
    paused: labels.statusPaused,
    waiting: labels.statusWaiting,
    done: labels.statusDone,
    failed: labels.statusFailed,
  })[status];

export const crewActionLabel = (action: Exclude<CrewAction, "message">, labels: AgentCrewLabels) =>
  ({
    pause: labels.actionPause,
    stop: labels.actionStop,
    resume: labels.actionResume,
    approve: labels.actionApprove,
    decline: labels.actionDecline,
    retry: labels.actionRetry,
  })[action];

const costFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const defaultCrewCost = (n: number) =>
  n > 0 && n < 0.01 ? `<$${costFormatter.format(0.01)}` : `$${costFormatter.format(n)}`;

export const crewRatio = (agent: CrewAgent) => Math.min(1, Math.max(0, agent.context || 0));
export const crewLimit = (agent: CrewAgent) =>
  Number.isFinite(agent.contextLimit) && agent.contextLimit! > 0 ? agent.contextLimit! : 0;
export const crewTokens = (agent: CrewAgent) => Math.round(crewRatio(agent) * crewLimit(agent));
export const compactCrewTokens = (n: number) => {
  if (n < 1000) return String(n);
  if (n < 999500) return `${Math.round(n / 1000)}k`;
  return `${Math.round(n / 100000) / 10}M`;
};

export interface CrewNode {
  agent: CrewAgent;
  parent: CrewNode | undefined;
  index: number;
  depth: number;
  branch: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

const placeNode = (
  agent: CrewAgent,
  parent: CrewNode | undefined,
  index: number,
  branch: number,
): CrewNode => {
  const depth = parent ? parent.depth + 1 : 0;
  return {
    agent,
    parent,
    index,
    depth,
    branch,
    x: 0,
    y: 0,
    width: 0,
    height: depth > 1 ? 82 : 116,
  };
};

const placeChild = (node: CrewNode, parent: CrewNode, wide: boolean) => {
  const inset = Math.min(28, Math.max(0, parent.width - 176));
  node.x = parent.x + inset;
  node.width = parent.width - (wide && node.depth === 2 ? 0 : inset);
};

// 每列保留一个子卡缩进，一级卡片以主卡为中心排列。
export const layoutCrew = (root: CrewAgent, width: number) => {
  const count = root.children?.length ?? 0;
  const wide = width >= Math.max(480, 244 * count - 8);
  const nodes: CrewNode[] = [];
  const byId = new Map<string, CrewNode>();
  const lead = placeNode(root, undefined, 0, 0);
  lead.width = wide ? 208 : width;
  if (wide) lead.x = (width - lead.width - (count ? 28 : 0)) / 2;
  const visit = (node: CrewNode): number => {
    nodes.push(node);
    byId.set(node.agent.id, node);
    const bottom = node.y + node.height;
    let end = bottom;
    const children = node.agent.children ?? [];
    for (const [i, agent] of children.entries()) {
      const child = placeNode(agent, node, nodes.length, node === lead ? i + 1 : node.branch);
      if (wide && node === lead) {
        child.x = lead.x + 244 * (i - (count - 1) / 2);
        child.y = bottom + 40;
        child.width = 208;
      } else {
        placeChild(child, node, wide);
        child.y = end + 10;
      }
      end = Math.max(end, visit(child));
    }
    return end;
  };
  const height = visit(lead);
  return { nodes, byId, height, wide };
};
export type CrewLayout = ReturnType<typeof layoutCrew>;

export const crewRoute = (from: CrewNode, to: CrewNode) => {
  const up: CrewNode[] = [];
  const down: CrewNode[] = [];
  let a = from;
  let b = to;
  while (a !== b) {
    if (a.depth >= b.depth) {
      up.push(a);
      a = a.parent!;
    } else {
      down.unshift(b);
      b = b.parent!;
    }
  }
  return { up, down };
};
