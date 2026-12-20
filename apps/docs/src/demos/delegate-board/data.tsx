import type { DelegateAgent, DelegateBoardData, DelegateTask } from "@matt-ui/motion";
import Claude from "@lobehub/icons/es/Claude";
import OpenAI from "@lobehub/icons/es/OpenAI";
import Gemini from "@lobehub/icons/es/Gemini";
import Github from "@lobehub/icons/es/Github";
import Notion from "@lobehub/icons/es/Notion";
import Figma from "@lobehub/icons/es/Figma";
import { HubSpotLogo, SlackLogo, StripeLogo } from "@/demos/agent-mailroom/logos";

export const DELEGATE_AGENTS: DelegateAgent[] = [
  {
    id: "research",
    name: "Researcher",
    avatar: <Claude.Color size={18} />,
    model: "Opus 5.5",
    current: 6,
    rate: 0.08,
  },
  {
    id: "writer",
    name: "Writer",
    avatar: <Claude.Color size={18} />,
    model: "Sonnet 5.5",
    rate: 0.03,
  },
  {
    id: "code",
    name: "Coder",
    avatar: <OpenAI size={18} />,
    model: "GPT-6 Sol",
    current: 12,
    rate: 0.06,
  },
  {
    id: "ops",
    name: "Ops",
    avatar: <Gemini.Color size={18} />,
    model: "Gemini 3.8 Flash",
    rate: 0.01,
  },
];

export const DELEGATE_TASKS: DelegateTask[] = [
  {
    id: "release",
    title: "撰写版本发布说明",
    estimate: 12,
    tools: [<Notion key="docs" size={13} />, <Github key="git" size={13} />],
  },
  {
    id: "fix",
    title: "修复结账用例偶发失败",
    estimate: 20,
    tools: [<Github key="run" size={13} />],
  },
  {
    id: "calls",
    title: "整理流失客户回访纪要",
    estimate: 15,
    tools: [<SlackLogo key="call" />, <Notion key="docs" size={13} />],
  },
  {
    id: "pricing",
    title: "更新定价页套餐说明",
    estimate: 10,
    tools: [<Figma.Color key="design" size={13} />],
  },
  {
    id: "crm",
    title: "清理 CRM 重复客户记录",
    estimate: 18,
    tools: [<HubSpotLogo key="crm" />],
  },
  { id: "scan", title: "竞品定价扫描", estimate: 10, agentId: "research" },
  { id: "auth", title: "重构鉴权中间件", estimate: 15, agentId: "code" },
  {
    id: "sdk",
    title: "升级 Stripe SDK",
    tools: [<StripeLogo key="stripe" />, <Github key="git" size={13} />],
    estimate: 10,
    agentId: "code",
  },
];

export interface DispatchQueueApiResponse {
  pool: {
    workerId: string;
    displayName: string;
    modelName: string;
    busyMinutes?: number;
    costPerMin: number;
  }[];
  backlog: {
    ticketId: string;
    summary: string;
    etaMinutes: number;
    assignedWorkerId?: string | null;
  }[];
}

export const DISPATCH_API_RESPONSE: DispatchQueueApiResponse = {
  pool: [
    {
      workerId: "eng-1",
      displayName: "CI Runner",
      modelName: "GPT-6 Sol",
      busyMinutes: 8,
      costPerMin: 0.05,
    },
    {
      workerId: "qa-1",
      displayName: "QA Verifier",
      modelName: "Gemini 3.8 Flash",
      costPerMin: 0.02,
    },
  ],
  backlog: [
    { ticketId: "t1", summary: "Run regression suite", etaMinutes: 14, assignedWorkerId: "eng-1" },
    { ticketId: "t2", summary: "Verify dark mode contrast", etaMinutes: 6 },
    { ticketId: "t3", summary: "Audit bundle diff", etaMinutes: 9 },
  ],
};

export const toDelegateBoardData = (res: DispatchQueueApiResponse): DelegateBoardData => ({
  agents: res.pool.map((w) => ({
    id: w.workerId,
    name: w.displayName,
    model: w.modelName,
    current: w.busyMinutes,
    rate: w.costPerMin,
  })),
  tasks: res.backlog.map((t) => ({
    id: t.ticketId,
    title: t.summary,
    estimate: t.etaMinutes,
    agentId: t.assignedWorkerId,
  })),
});
