/**
 * DecisionInbox 示例数据。正式组件不内置任何决策，这里的数据只服务于展示站示例。
 */
import type { DecisionInboxItem } from "@matt-ui/ui";

export const DECISIONS: DecisionInboxItem[] = [
  {
    id: "onboarding",
    question: "把新新手引导推送给全部用户？",
    agent: "增长助手",
    ago: "2 分钟前",
    context: "实验组激活率 +8% · 两周数据",
    options: [
      { id: "rollout", label: "全量上线", tone: "primary" },
      { id: "keep", label: "继续观察" },
    ],
  },
  {
    id: "figma",
    question: "为设计团队续费 Figma？",
    agent: "财务助手",
    ago: "12 分钟前",
    context: "12 席 · $1,800 / 年 · 5 天后续费",
    allowCustom: true,
    options: [
      { id: "renew", label: "续费", tone: "primary" },
      { id: "adjust", label: "调整席位" },
    ],
  },
  {
    id: "deploy",
    question: "将搜索服务部署到 us-east-2？",
    agent: "部署助手",
    ago: "26 分钟前",
    context: "预发压测通过 · 月成本 +$186",
    options: [
      { id: "ship", label: "确认部署", tone: "primary" },
      { id: "later", label: "排到今晚窗口" },
    ],
  },
];

/** 后端返回的原始审批请求结构，用于 adapter 示例 */
export interface AgentRequest {
  requestId: string;
  prompt: string;
  requester: string;
  createdMinutesAgo: number;
  choices: { key: string; text: string; danger?: boolean }[];
}

export const AGENT_REQUESTS: AgentRequest[] = [
  {
    requestId: "req-301",
    prompt: "Pause the nightly data export while the warehouse migrates?",
    requester: "Data agent",
    createdMinutesAgo: 4,
    choices: [
      { key: "pause", text: "Pause" },
      { key: "skip", text: "Keep running", danger: true },
    ],
  },
  {
    requestId: "req-302",
    prompt: "Invite the Northwind team to the shared workspace?",
    requester: "Ops agent",
    createdMinutesAgo: 17,
    choices: [
      { key: "invite", text: "Invite" },
      { key: "later", text: "Not now" },
    ],
  },
];

export const toInboxItems = (requests: AgentRequest[]): DecisionInboxItem[] =>
  requests.map((request) => ({
    id: request.requestId,
    question: request.prompt,
    agent: request.requester,
    ago: `${request.createdMinutesAgo} min ago`,
    options: request.choices.map((choice, index) => ({
      id: choice.key,
      label: choice.text,
      tone: choice.danger ? "destructive" : index === 0 ? "primary" : "neutral",
    })),
  }));
