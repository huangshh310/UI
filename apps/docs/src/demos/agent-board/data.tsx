import type {
  AgentBoardData,
  BoardAgent,
  BoardOutput,
  BoardProject,
  BoardUpdate,
} from "@matt-ui/ui";
import {
  Braces,
  CircleDashed,
  CodeXml,
  Component,
  Feather,
  FileText,
  Folder,
  GitBranch,
  GitPullRequest,
  Headphones,
  MessagesSquare,
  Sparkle,
} from "lucide-react";

export const BOARD_AGENTS: BoardAgent[] = [
  { id: "support", name: "服务助手", tone: "orange", logo: <Sparkle className="fill-current" /> },
  { id: "plan", name: "项目助理", tone: "violet" },
  { id: "dev", name: "研发助手", tone: "blue", logo: <CodeXml /> },
  { id: "writer", name: "文档助手", tone: "pink", logo: <Feather /> },
];

export const BOARD_PROJECTS: BoardProject[] = [
  {
    id: "inbox",
    name: "客户支持",
    source: { name: "客服收件箱", logo: <Headphones className="text-info" /> },
  },
  {
    id: "billing",
    name: "结算服务",
    source: { name: "代码仓库", logo: <GitBranch /> },
    needs: { agent: "dev", text: "确认合并结算服务的迁移变更" },
  },
  {
    id: "guide",
    name: "新手引导",
    source: { name: "项目管理", logo: <CircleDashed className="text-palette-purple" /> },
  },
  {
    id: "system",
    name: "设计系统",
    source: { name: "组件库", logo: <Component className="text-success" /> },
  },
];

export const BOARD_OUTPUTS: BoardOutput[] = [
  { id: "replies", name: "回复", icon: <MessagesSquare /> },
  { id: "changes", name: "合并请求", icon: <GitPullRequest /> },
  { id: "tickets", name: "工单", icon: <Folder /> },
  { id: "docs", name: "文档", icon: <FileText /> },
];

export const BOARD_INITIAL_UPDATES: BoardUpdate[] = [
  {
    id: "1",
    agent: "support",
    project: "inbox",
    text: "回复了 14 条付款咨询",
    output: "replies",
    ref: "#4812",
  },
  {
    id: "2",
    agent: "dev",
    project: "billing",
    text: "实现迁移脚本",
    output: "changes",
    ref: "#597",
  },
  {
    id: "3",
    agent: "plan",
    project: "guide",
    text: "整理了用户反馈",
    output: "tickets",
    ref: "UX-211",
  },
  { id: "4", agent: "support", project: "billing", text: "复核历史账单的退款记录" },
  {
    id: "5",
    agent: "writer",
    project: "guide",
    text: "更新欢迎页文案",
    output: "docs",
    ref: "欢迎页",
  },
  {
    id: "6",
    agent: "dev",
    project: "system",
    text: "补充夜间模式示例",
    output: "changes",
    ref: "#601",
  },
  {
    id: "7",
    agent: "plan",
    project: "guide",
    text: "把注册流程拆成 3 个子任务",
    output: "tickets",
    ref: "UX-212",
  },
  {
    id: "8",
    agent: "writer",
    project: "system",
    text: "补充间距与字号的使用说明",
    output: "docs",
    ref: "排版",
  },
];

export const BOARD_STREAM_UPDATES: BoardUpdate[] = [
  {
    id: "9",
    agent: "dev",
    project: "inbox",
    text: "修复退款模板的占位符",
    output: "changes",
    ref: "#602",
  },
  {
    id: "10",
    agent: "support",
    project: "inbox",
    text: "处理了 6 条退款咨询",
    output: "replies",
    ref: "#4830",
  },
  {
    id: "11",
    agent: "writer",
    project: "system",
    text: "更新卡片在深色主题下的示例",
    output: "docs",
    ref: "卡片",
  },
  {
    id: "12",
    agent: "plan",
    project: "guide",
    text: "完成首次登录的验收清单",
    output: "tickets",
    ref: "UX-215",
  },
  {
    id: "13",
    agent: "writer",
    project: "guide",
    text: "整理移动端新手指引",
    output: "docs",
    ref: "指引",
  },
  {
    id: "14",
    agent: "dev",
    project: "system",
    text: "统一表单控件的焦点样式",
    output: "changes",
    ref: "#604",
  },
];

export const BOARD_APPROVAL_UPDATE: BoardUpdate = {
  id: "review",
  agent: "dev",
  project: "billing",
  text: "已合并结算服务迁移",
  output: "changes",
  ref: "#603",
};

export const PROJECT_BOARD_DATA: AgentBoardData = {
  agents: [
    { id: "dev", name: "研发助手", logo: <Braces />, status: "working" },
    { id: "writer", name: "文档助手", tone: "green" },
  ],
  projects: [
    { id: "billing", name: "结算服务" },
    { id: "system", name: "设计系统" },
  ],
  updates: [
    { id: "1", agent: "dev", project: "billing", text: "实现迁移脚本" },
    { id: "2", agent: "dev", project: "system", text: "补充夜间模式示例" },
    { id: "3", agent: "writer", project: "system", text: "补充间距与字号的使用说明" },
  ],
};

export interface WorkflowTopologyResponse {
  workers: { key: string; title: string; active: boolean; color: "blue" | "green" | "orange" }[];
  streams: { slug: string; title: string; approval_note?: string; requester?: string }[];
  artifacts: { code: string; label: string }[];
  activity: {
    id: string;
    worker: string;
    stream: string;
    summary: string;
    artifact?: string;
    tag?: string;
  }[];
}

export const WORKFLOW_TOPOLOGY_RESPONSE: WorkflowTopologyResponse = {
  workers: [
    { key: "coder", title: "Code Agent", active: true, color: "blue" },
    { key: "qa", title: "QA Agent", active: false, color: "green" },
    { key: "docs", title: "Docs Agent", active: false, color: "orange" },
  ],
  streams: [
    {
      slug: "payments",
      title: "Payments API",
      approval_note: "Approve schema migration before deploy",
      requester: "coder",
    },
    { slug: "portal", title: "Developer Portal" },
  ],
  artifacts: [
    { code: "pr", label: "Pull Requests" },
    { code: "guide", label: "Guides" },
  ],
  activity: [
    {
      id: "a1",
      worker: "coder",
      stream: "payments",
      summary: "Prepared migration script",
      artifact: "pr",
      tag: "#408",
    },
    {
      id: "a2",
      worker: "qa",
      stream: "payments",
      summary: "Verified staging checkout",
      artifact: "pr",
      tag: "#409",
    },
    {
      id: "a3",
      worker: "docs",
      stream: "portal",
      summary: "Updated webhook payload docs",
      artifact: "guide",
      tag: "v3",
    },
  ],
};

export const toAgentBoardData = (res: WorkflowTopologyResponse): AgentBoardData => ({
  agents: res.workers.map((w) => ({
    id: w.key,
    name: w.title,
    tone: w.color,
    status: w.active ? "working" : "idle",
  })),
  projects: res.streams.map((s) => ({
    id: s.slug,
    name: s.title,
    needs: s.approval_note ? { agent: s.requester, text: s.approval_note } : undefined,
  })),
  outputs: res.artifacts.map((a) => ({ id: a.code, name: a.label })),
  updates: res.activity.map((item) => ({
    id: item.id,
    agent: item.worker,
    project: item.stream,
    text: item.summary,
    output: item.artifact,
    ref: item.tag,
  })),
});
