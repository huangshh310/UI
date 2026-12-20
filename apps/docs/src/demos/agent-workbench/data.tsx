/**
 * AgentWorkbench 示例数据。正式组件不内置任何业务数据，这里的数据只服务于展示站示例。
 */
import {
  FileType,
  type AgentWorkbenchData,
  type WorkbenchFile,
  type WorkbenchStep,
  type WorkbenchTool,
} from "@matt-ui/ui";
import { GoogleDriveLogoIcon } from "@phosphor-icons/react";
import { BookOpen, CalendarDays, ChartColumn, Database, Mail, Search, Table } from "lucide-react";
import type { ReactNode } from "react";
import { GmailLogo } from "@/demos/agent-mailroom/logos";

export const WORKBENCH_AGENT = {
  id: "assistant",
  name: "日程助手",
  subtitle: "使用你的 Google 账号",
  details: [
    { label: "模型", value: "Claude Sonnet 4.5" },
    { label: "授权范围", value: "发送邮件前需确认" },
    { label: "开始时间", value: "上午 9:41" },
  ],
};
export const WORKBENCH_USER = {
  name: "林晨",
  photo:
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces",
  message: "下周帮我和周明约 30 分钟讨论项目进度。开会之前，把第四季度的预算表发给他。",
};
export const WORKBENCH_FILES: WorkbenchFile[] = [
  {
    id: "budget",
    name: "第四季度预算.xlsx",
    meta: "48 KB",
    logo: <FileType type="xlsx" variant="solid" size="mini" glyph />,
    details: [
      { label: "类型", value: "Excel 电子表格" },
      { label: "工作表", value: "3 张" },
      { label: "上传人", value: WORKBENCH_USER.name },
      { label: "上传时间", value: "今天 9:40" },
    ],
  },
  {
    id: "brief",
    name: "项目启动简报.docx",
    meta: "6 页",
    logo: <FileType type="docx" size="mini" variant="solid" glyph />,
    details: [
      { label: "类型", value: "Word 文档" },
      { label: "上传人", value: WORKBENCH_USER.name },
    ],
  },
  {
    id: "contract",
    name: "供应商合同.pdf",
    meta: "12 页",
    logo: <FileType type="pdf" size="mini" variant="solid" glyph />,
    details: [
      { label: "类型", value: "PDF 文档" },
      { label: "上传人", value: WORKBENCH_USER.name },
    ],
  },
];
export const WORKBENCH_TOOLS: WorkbenchTool[] = [
  {
    id: "mail",
    name: "Gmail",
    logo: <GmailLogo />,
    scope: "读取和发送 · lin@example.com",
    last: "发送每周摘要",
    when: "2 小时前",
    details: [
      { label: "权限", value: "读取、起草、发送" },
      { label: "账号", value: "lin@example.com" },
      { label: "连接日期", value: "3 月 4 日" },
    ],
  },
  {
    id: "calendar",
    name: "Google 日历",
    logo: <CalendarDays className="text-info" />,
    scope: "查询和预订 · 工作",
    last: "调整设计评审时间",
    when: "昨天",
    details: [
      { label: "权限", value: "查询和创建日程" },
      { label: "日历", value: "工作" },
      { label: "时区", value: "上海" },
    ],
  },
  {
    id: "drive",
    name: "Google 云端硬盘",
    logo: <GoogleDriveLogoIcon weight="fill" className="text-success" />,
    scope: "读取和共享 · 财务",
    last: "查找第三季度报告",
    when: "周一",
    details: [
      { label: "权限", value: "读取和共享" },
      { label: "文件夹", value: "财务" },
    ],
  },
];
export const WORKBENCH_ACTIONS: Required<Pick<WorkbenchStep, "id" | "at" | "text">>[] = [
  { id: "request", at: "user", text: "读取林晨的请求" },
  { id: "read", at: "files", text: "读取第四季度预算.xlsx" },
  { id: "check", at: "calendar", text: "查询下周的空闲时段" },
  { id: "book", at: "calendar", text: "预订周二 10:30 至 11:00" },
  { id: "share", at: "drive", text: "向周明共享第四季度预算表" },
  { id: "invite", at: "mail", text: "向周明发送会议邀请" },
];
export const WORKBENCH_DELAYS = [600, 1600, 2000, 2200, 1600, 1800, 2000];

/** 已结束的周报请求：没有附件，工具超过四个时最后一张卡片汇总其余工具 */
export const WORKBENCH_SUMMARY: AgentWorkbenchData = {
  user: { name: "许宁", message: "汇总上周工单，列出尚未解决的问题。" },
  agent: { id: "support", name: "客服分析助手", subtitle: "只读访问" },
  done: true,
  steps: [
    { id: "read", at: "db", text: "汇总 126 条工单" },
    { id: "write", at: "table", text: "导出 8 条待处理记录" },
  ],
  tools: [
    { id: "db", name: "工单库", logo: <Database />, scope: "只读", last: "读取上周工单" },
    { id: "table", name: "表格", logo: <Table />, scope: "创建表格", last: "导出待处理记录" },
    { id: "search", name: "搜索", logo: <Search />, scope: "内部资料" },
    { id: "mail", name: "邮件", logo: <Mail /> },
    { id: "docs", name: "知识库", logo: <BookOpen /> },
    { id: "report", name: "数据分析", logo: <ChartColumn /> },
  ],
};

/** 模拟业务后端返回的运行记录：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface AgentRunResponse {
  requester: { display_name: string; prompt: string };
  assistant: { key: string; label: string; model: string };
  attachments: { file_id: string; filename: string; size_kb: number }[];
  integrations: { slug: string; title: string; permission: string }[];
  events: { seq: number; target: string; summary: string; state: "running" | "finished" }[];
  finished: boolean;
}

export const AGENT_RUN_RESPONSE: AgentRunResponse = {
  requester: { display_name: "周明", prompt: "把本周的发布说明整理成邮件，发给产品组。" },
  assistant: { key: "release", label: "发布助手", model: "Claude Sonnet 4.5" },
  attachments: [{ file_id: "notes", filename: "发布说明.md", size_kb: 12 }],
  integrations: [
    { slug: "mail", title: "邮件", permission: "起草与发送" },
    { slug: "docs", title: "知识库", permission: "只读" },
  ],
  events: [
    { seq: 1, target: "user", summary: "读取周明的请求", state: "finished" },
    { seq: 2, target: "files", summary: "读取发布说明.md", state: "finished" },
    { seq: 3, target: "mail", summary: "起草发布邮件", state: "running" },
  ],
  finished: false,
};

const TOOL_LOGOS: Record<string, ReactNode> = { mail: <Mail />, docs: <BookOpen /> };

export const toWorkbench = (run: AgentRunResponse): AgentWorkbenchData => ({
  user: { name: run.requester.display_name, message: run.requester.prompt },
  agent: {
    id: run.assistant.key,
    name: run.assistant.label,
    details: [{ label: "模型", value: run.assistant.model }],
  },
  files: run.attachments.map((file) => ({
    id: file.file_id,
    name: file.filename,
    meta: `${file.size_kb} KB`,
  })),
  tools: run.integrations.map((tool) => ({
    id: tool.slug,
    name: tool.title,
    scope: tool.permission,
    logo: TOOL_LOGOS[tool.slug],
  })),
  steps: run.events.map((event) => ({
    id: String(event.seq),
    at: event.target,
    text: event.summary,
    running: event.state === "running",
  })),
  done: run.finished,
});
