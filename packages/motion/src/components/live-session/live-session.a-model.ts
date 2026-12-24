import type { StreamAgent, StreamMessage, StreamSend } from "@matt-ui/ui/collaboration-stream";
import type { ContextPart } from "@matt-ui/ui/context-window";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { SteerStep } from "../agent-steering/index.js";
import type {
  LiveSessionContextConfig,
  LiveSessionData,
  LiveSessionLabels,
  LiveSessionStep,
} from "./live-session.types.js";

export interface LiveSessionRuntimeState {
  agents: readonly StreamAgent[];
  messages: readonly StreamMessage[];
  steps: readonly LiveSessionStep[];
  context?: LiveSessionContextConfig;
}

export const DEFAULT_LIVE_SESSION_LABELS: LiveSessionLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无协同会话数据",
  regionLabel: "多智能体实时协同会话台",
  streamTitle: "实时协同会话",
  planTitle: "团队计划",
  contextTitle: "共享上下文",
  composerPlaceholder: "输入指令或使用 @ 提及特定智能体…",
  replyFallback: "收到，已同步至团队计划并开始推进当前步骤。",
};

export function formatSessionClock(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function resolveReplyAgent(
  payload: StreamSend,
  agents: readonly StreamAgent[],
): StreamAgent | undefined {
  for (const id of payload.to) {
    if (id === "all") continue;
    const match = agents.find((agent) => agent.id === id);
    if (match) return match;
  }
  return agents[0];
}

const KEYWORD_REPLIES: readonly { pattern: RegExp; reply: string }[] = [
  {
    pattern: /确认|批准|同意|通过|继续/,
    reply: "已收到确认，团队计划已进入下一阶段，工程师同步启动组件搭建与联调。",
  },
  {
    pattern: /文案|标题|措辞|口吻/,
    reply: "已按你的要求微调三档方案的价值主张与按钮文案，并更新至 plans-copy.md。",
  },
  {
    pattern: /价格|定价|席位|免费版|折扣/,
    reply: "已重新核对免费版配额与按席位阶梯价格，更新后的对比表已同步到共享上下文。",
  },
  {
    pattern: /实现|开发|页面|组件|上线|测试/,
    reply: "已锁定计费切换交互与响应式断点，正在补齐单元测试并准备预发验收。",
  },
];

const ROLE_REPLIES: readonly { id: string; keyword: string; reply: string }[] = [
  {
    id: "researcher",
    keyword: "调研",
    reply: "已补充最新一轮竞品席位定价与免费配额抽样，关键结论已追加到 pricing-table.csv。",
  },
  {
    id: "writer",
    keyword: "撰稿",
    reply: "已同步修订定价页文案与核心权益清单，等待编排器汇总验收。",
  },
  {
    id: "engineer",
    keyword: "工程",
    reply: "已接手前端定价页与月/年付切换逻辑，稍后提交预览分支供团队核验。",
  },
];

export function deriveAgentReply(
  payload: StreamSend,
  responder: StreamAgent | undefined,
  fallback: string,
): string {
  const byKeyword = KEYWORD_REPLIES.find((entry) => entry.pattern.test(payload.text));
  if (byKeyword) return byKeyword.reply;
  if (responder) {
    const byRole = ROLE_REPLIES.find(
      (entry) => responder.id === entry.id || responder.name.includes(entry.keyword),
    );
    if (byRole) return byRole.reply;
  }
  return fallback;
}

export function estimateTokensForText(text: string): number {
  return Math.max(480, text.trim().length * 52);
}

function selectTokenPartIndex(parts: readonly ContextPart[], preferredId: string): number {
  const direct = parts.findIndex((part) => part.id === preferredId && !part.items);
  if (direct >= 0) return direct;
  const chat = parts.findIndex((part) => part.id === "chat" && !part.items);
  if (chat >= 0) return chat;
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const part = parts[i];
    if (part && !part.locked && !part.items) return i;
  }
  return -1;
}

export function incrementContextTokens(
  context: LiveSessionContextConfig | undefined,
  delta: number,
  partId = "conversation",
): LiveSessionContextConfig | undefined {
  if (!context || delta <= 0) return context;
  const targetIndex = selectTokenPartIndex(context.parts, partId);
  if (targetIndex < 0) return context;
  const totalUsed = context.parts.reduce((sum, part) => {
    const itemTokens = part.items?.reduce((acc, item) => acc + item.tokens, 0);
    return sum + (itemTokens ?? part.tokens ?? 0);
  }, 0);
  const headroom = Math.max(0, context.limit - totalUsed);
  const applied = Math.min(delta, headroom);
  if (applied <= 0) return context;
  const nextParts = context.parts.map((part, index) =>
    index === targetIndex ? { ...part, tokens: (part.tokens ?? 0) + applied } : part,
  );
  return { ...context, parts: nextParts };
}

function advancePlanStep(steps: readonly LiveSessionStep[]): readonly LiveSessionStep[] {
  const activeIdx = steps.findIndex((step) => step.status === "active");
  if (activeIdx < 0) return steps;
  return steps.map((step, index) => {
    if (index === activeIdx) return { ...step, status: "done", duration: step.duration ?? "38s" };
    if (index === activeIdx + 1 && step.status !== "done") return { ...step, status: "active" };
    return step;
  });
}

function resolveTypingMessages(messages: readonly StreamMessage[]): {
  changed: boolean;
  messages: readonly StreamMessage[];
} {
  let changed = false;
  const next = messages.map((msg) => {
    if (!msg.typing) return msg;
    changed = true;
    return {
      ...msg,
      typing: false,
      at: msg.at ?? formatSessionClock(),
      text: msg.text || "已完成新版定价网格结构与按席位计费切换器初稿，等待最终价格确认。",
    };
  });
  return { changed, messages: next };
}

function applySimulationBeatTwo(state: LiveSessionRuntimeState): LiveSessionRuntimeState {
  const hasEngineer = state.agents.some(
    (agent) => agent.id === "engineer" || agent.name === "工程师",
  );
  const agents = hasEngineer
    ? state.agents
    : [...state.agents, { id: "engineer", name: "工程师", model: "代码工程模型" }];
  const spawnId = "live-sim-spawn-engineer";
  const hasSpawn = state.messages.some((msg) => msg.id === spawnId);
  const leadId = agents[0]?.id ?? "orchestrator";
  const messages = hasSpawn
    ? state.messages
    : [
        ...state.messages,
        {
          id: spawnId,
          from: leadId,
          to: "engineer",
          kind: "spawn" as const,
          text: "接入定价数据与文案稿，搭建响应式定价卡片与计费周期切换。",
        },
      ];
  return {
    agents,
    messages,
    steps: state.steps,
    context: incrementContextTokens(state.context, 2_200),
  };
}

function applySimulationBeatThree(state: LiveSessionRuntimeState): LiveSessionRuntimeState {
  const approvalId = "live-sim-approval-request";
  if (state.messages.some((msg) => msg.id === approvalId)) return state;
  const leadId = state.agents[0]?.id ?? "orchestrator";
  const approvalMessage: StreamMessage = {
    id: approvalId,
    from: leadId,
    to: "you",
    kind: "question",
    at: formatSessionClock(),
    text: "工程师已拉起预览分支，是否批准按当前三档单价（¥0 / ¥79 / ¥159 每席每月）合并至发布候选？",
  };
  return {
    agents: state.agents,
    messages: [...state.messages, approvalMessage],
    steps: advancePlanStep(state.steps),
    context: incrementContextTokens(state.context, 3_100),
  };
}

function applySimulationBeatFour(state: LiveSessionRuntimeState): LiveSessionRuntimeState {
  const reportId = "live-sim-engineer-ready";
  if (state.messages.some((msg) => msg.id === reportId)) return state;
  const leadId = state.agents[0]?.id ?? "orchestrator";
  const engineer = state.agents.find((agent) => agent.id === "engineer" || agent.name === "工程师");
  if (!engineer) return state;
  const reportMessage: StreamMessage = {
    id: reportId,
    from: engineer.id,
    to: leadId,
    kind: "share",
    at: formatSessionClock(),
    text: "定价卡片矩阵、年付 8 折切换与无障碍键盘导航已全部通过本地校验。",
    attachments: [{ label: "pricing-grid.tsx", kind: "code", meta: "组件与单测已就绪" }],
  };
  return {
    agents: state.agents,
    messages: [...state.messages, reportMessage],
    steps: state.steps,
    context: incrementContextTokens(state.context, 2_600),
  };
}

export function applyLiveSessionSimulationBeat(
  state: LiveSessionRuntimeState,
  beat: number,
): LiveSessionRuntimeState {
  if (beat === 1) {
    const resolved = resolveTypingMessages(state.messages);
    return {
      ...state,
      messages: resolved.messages,
      context: incrementContextTokens(state.context, resolved.changed ? 1_900 : 1_200),
    };
  }
  if (beat === 2) return applySimulationBeatTwo(state);
  if (beat === 3) return applySimulationBeatThree(state);
  if (beat === 4) return applySimulationBeatFour(state);
  return state;
}

export function projectSteerSteps(
  steps: readonly LiveSessionStep[],
  activeFocus: string | null,
): SteerStep[] {
  return steps.map((step) => ({
    id: step.id,
    title: step.title,
    status: step.status,
    duration: step.duration,
    startedAt: step.startedAt,
    notes: step.notes,
    dimmed: activeFocus !== null && step.agent !== undefined && step.agent !== activeFocus,
  }));
}

export function toRuntimeState(data: LiveSessionData): LiveSessionRuntimeState {
  return {
    agents: data.agents,
    messages: data.messages,
    steps: data.steps,
    context: data.context,
  };
}
