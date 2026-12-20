/**
 * MemoryGraph 示例数据。正式组件不内置任何智能体、记忆或工具数据，这里的数据只服务于展示站示例。
 */
import Figma from "@lobehub/icons/es/Figma";
import Github from "@lobehub/icons/es/Github";
import Notion from "@lobehub/icons/es/Notion";
import Vercel from "@lobehub/icons/es/Vercel";
import type { Memory, MemoryAgent, MemoryGraphData, MemoryTool } from "@matt-ui/ui";
import {
  AudioLines,
  BookOpen,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Cloud,
  FolderArchive,
  Mail,
  MessageSquareText,
  NotebookPen,
} from "lucide-react";

export const DEMO_NOW = Date.UTC(2026, 10, 30, 8);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const BASIC_AGENT: MemoryAgent = { id: "assistant", name: "个人助手", subtitle: "准备就绪" };
export const BASIC_RECALLING = ["brief"];
export const BASIC_ACTIVE_TOOLS = ["linear"];

export const BASIC_MEMORIES: Memory[] = [
  {
    id: "brief",
    text: "偏好简短回答",
    source: "你曾两次要求精简回复",
    tag: "回复偏好",
    artifact: {
      name: "对话反馈",
      kind: "聊天记录",
      logo: <MessageSquareText className="text-trail" />,
    },
    learned: DEMO_NOW - 9 * DAY,
    uses: 28,
  },
  {
    id: "profile",
    text: "在微光担任产品设计师",
    source: "来自个人资料",
    tag: "个人信息",
    artifact: { name: "林夏的简历.pdf", kind: "PDF" },
    learned: DEMO_NOW - 88 * DAY,
    uses: 41,
  },
  {
    id: "launch",
    text: "新版将于 12 月 4 日上线",
    source: "来自项目启动会",
    tag: "改版计划",
    artifact: { name: "启动会纪要.docx", kind: "DOCX" },
    via: "notion",
    related: ["budget"],
    learned: DEMO_NOW - 21 * DAY,
    uses: 12,
  },
  {
    id: "budget",
    text: "第四季度设计预算为 32 万元",
    source: "来自财务预算表",
    tag: "改版计划",
    artifact: { name: "设计预算.xlsx", kind: "XLSX" },
    via: "notion",
    learned: DEMO_NOW - 60 * DAY,
    uses: 6,
  },
];

export const BASIC_TOOLS: MemoryTool[] = [
  {
    id: "github",
    name: "GitHub",
    logo: <Github size={14} />,
    access: "读写",
    scope: "glow/web",
    note: "创建了合并请求 #482",
    used: DEMO_NOW - 42 * MINUTE,
    calls: 318,
  },
  {
    id: "linear",
    name: "Linear",
    logo: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="text-commit-refactor" aria-hidden>
        <path d="M2.9 4.2A12 12 0 0 1 19.8 21.1ZM1.8 5.6 18.4 22.2Q17.6 22.7 16.7 23L1 7.3Q1.3 6.4 1.8 5.6ZM.3 9.2 14.8 23.7Q13.6 24 12.2 24L0 11.8Q0 10.4.3 9.2ZM.2 14 10 23.8A12 12 0 0 1 .2 14Z" />
      </svg>
    ),
    access: "只读",
    scope: "官网改版",
    note: "列出了待解决的问题",
    used: DEMO_NOW,
    calls: 54,
  },
  {
    id: "notion",
    name: "Notion",
    logo: <Notion size={14} />,
    access: "只读",
    scope: "设计知识库",
    note: "查看了晨会记录",
    used: DEMO_NOW - DAY,
    calls: 96,
  },
  {
    id: "figma",
    name: "Figma",
    logo: <Figma.Color size={14} />,
    access: "只读",
    scope: "微光设计文件",
    note: "查看了最新设计稿",
    used: DEMO_NOW - 5 * HOUR,
    calls: 32,
  },
  {
    id: "vercel",
    name: "Vercel",
    logo: <Vercel size={14} />,
    access: "部署",
    scope: "预览环境",
    note: "部署了预览版本",
    used: DEMO_NOW - 2 * DAY,
    calls: 17,
  },
];

export const BASIC_CATALOG: MemoryTool[] = [
  {
    id: "calendar",
    name: "日历",
    logo: <CalendarDays className="text-trail-strong" />,
    access: "只读",
    scope: "工作日程",
    calls: 0,
  },
  {
    id: "mail",
    name: "邮件",
    logo: <Mail className="text-destructive" />,
    access: "只读",
    scope: "收件箱",
    calls: 0,
  },
  {
    id: "drive",
    name: "云盘",
    logo: <Cloud className="text-success" />,
    access: "只读",
    scope: "项目文件夹",
    calls: 0,
  },
];

export const LEARNING_AGENT: MemoryAgent = {
  id: "release",
  name: "发布助手",
  subtitle: "等待排期更新",
};

export const LEARNING_TOOLS: MemoryTool[] = [
  { id: "calendar", name: "发布日历", logo: <CalendarClock />, access: "只读", scope: "正式环境" },
  { id: "checklist", name: "验收清单", logo: <ClipboardList />, access: "只读", scope: "移动端" },
];

const LEARNING_ORIGINAL: Memory[] = [
  {
    id: "thu",
    text: "周四发布",
    source: "原定上线时间",
    via: "calendar",
    learned: DEMO_NOW - 7 * DAY,
    uses: 5,
  },
  { id: "check", text: "发布前一天完成验收", source: "来自验收清单", via: "checklist", uses: 8 },
];

const LEARNING_UPDATED: Memory[] = [
  ...LEARNING_ORIGINAL,
  {
    id: "fri",
    text: "周五发布",
    source: "回归测试多安排一天",
    via: "calendar",
    replaces: "thu",
    related: ["check"],
    learned: DEMO_NOW,
    uses: 0,
  },
];

export const LEARNING_STEPS = [
  { label: "更新排期", memories: LEARNING_ORIGINAL, using: [], recalling: ["thu"] },
  { label: "查看验收安排", memories: LEARNING_UPDATED, using: ["calendar"], recalling: [] },
  {
    label: "恢复原排期",
    memories: LEARNING_UPDATED,
    using: ["checklist"],
    recalling: ["fri", "check"],
  },
] as const;

export const OVERFLOW_DATA: MemoryGraphData = {
  agent: { id: "research", name: "访谈助手" },
  memories: [
    { id: "length", text: "每场访谈控制在半小时内", source: "招募说明", via: "mail" },
    {
      id: "consent",
      text: "录音前先征得同意",
      source: "访谈须知",
      via: "guide",
      related: ["audio"],
    },
    { id: "notes", text: "原话与观察分开记录", source: "笔记模板", via: "notes" },
    { id: "locale", text: "按受访者时区预约", source: "邀约流程", via: "calendar" },
    { id: "privacy", text: "报告中使用受访者编号", source: "隐私约定", via: "guide" },
    { id: "check", text: "会后核对转写稿", source: "整理清单", via: "tasks" },
    { id: "archive", text: "按月份归档访谈资料", source: "归档规则", via: "archive" },
    {
      id: "audio",
      text: "保留原始录音",
      source: "仅保留授权的音频",
      via: "audio-library",
      related: ["consent", "archive"],
    },
  ],
  tools: [
    { id: "guide", name: "研究手册", logo: <BookOpen />, access: "只读", scope: "团队规范" },
    { id: "notes", name: "访谈笔记", logo: <NotebookPen />, access: "读写", scope: "研究小组" },
    { id: "mail", name: "邀约邮箱", logo: <Mail />, access: "只读", scope: "招募邮件" },
    { id: "calendar", name: "团队日历", logo: <CalendarDays />, access: "读写", scope: "访谈日程" },
    { id: "tasks", name: "任务清单", logo: <ClipboardList />, access: "读写", scope: "跟进事项" },
    { id: "archive", name: "资料归档", logo: <FolderArchive />, access: "只读", scope: "历史项目" },
    {
      id: "audio-library",
      name: "录音库",
      logo: <AudioLines />,
      access: "只读",
      scope: "已授权录音",
      note: "核对原始音频",
      calls: 12,
    },
  ],
};

/** 模拟后端返回的智能体知识图谱接口结构，由 adapter 转换为 MemoryGraphData */
export interface MemorySnapshotApiResponse {
  assistant: { uid: string; display_name: string; status_text: string };
  facts: { fact_id: string; statement: string; origin?: string; connector_id?: string }[];
  connectors: { connector_id: string; title: string; permission: string; scope?: string }[];
}

export const MEMORY_SNAPSHOT_API_RESPONSE: MemorySnapshotApiResponse = {
  assistant: {
    uid: "oncall-bot",
    display_name: "On-call Copilot",
    status_text: "Monitoring alerts",
  },
  facts: [
    {
      fact_id: "freeze",
      statement: "Freeze deploys on Fridays after 16:00 UTC",
      origin: "Release policy",
      connector_id: "runbook",
    },
    {
      fact_id: "escalation",
      statement: "Page payments primary on p99 > 600ms",
      origin: "Incident playbook",
      connector_id: "pager",
    },
  ],
  connectors: [
    { connector_id: "runbook", title: "Runbook Wiki", permission: "Read", scope: "SRE docs" },
    { connector_id: "pager", title: "PagerDuty", permission: "Read/Write", scope: "Incidents" },
  ],
};

export const toMemoryGraphData = (response: MemorySnapshotApiResponse): MemoryGraphData => ({
  agent: {
    id: response.assistant.uid,
    name: response.assistant.display_name,
    subtitle: response.assistant.status_text,
  },
  memories: response.facts.map((fact) => ({
    id: fact.fact_id,
    text: fact.statement,
    source: fact.origin,
    via: fact.connector_id,
  })),
  tools: response.connectors.map((connector) => ({
    id: connector.connector_id,
    name: connector.title,
    access: connector.permission,
    scope: connector.scope,
  })),
});
