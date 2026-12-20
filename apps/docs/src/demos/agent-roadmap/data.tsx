/**
 * AgentRoadmap 示例数据：跨月排期、按日发布计划，以及后端原始结构与 adapter。
 */
import type { AgentRoadmapItem } from "@matt-ui/ui";
import { ChartColumn, FileText, GitBranch, Globe, Layers, ShieldCheck } from "lucide-react";

const writer = { id: "writer", name: "文档助手", color: "var(--ui-primary)" };
export const ROADMAP_LANES: AgentRoadmapItem[] = [
  {
    id: "node",
    name: "将 1,284 个仓库迁移到 Node 22",
    icon: <GitBranch />,
    agent: { id: "migrator", name: "迁移助手", color: "oklch(from var(--ui-primary) l c 240)" },
    start: "2026-03-02",
    target: "2026-05-15",
    projected: "2026-06-26",
    progress: 0.78,
    progressLabel: "1,002 / 1,284 个仓库",
    status: "仓库 1,003 · 修复 2 项失败测试",
    working: true,
    history: [0.03, 0.09, 0.17, 0.26, 0.34, 0.41, 0.49, 0.54, 0.59, 0.62, 0.65, 0.68, 0.71, 0.75],
    milestones: [{ date: "2026-04-10", label: "核心仓库迁移完成" }],
  },
  {
    id: "embed",
    name: "回填商品嵌入向量",
    icon: <Layers />,
    agent: { id: "indexer", name: "索引助手", color: "oklch(from var(--ui-primary) l c 178)" },
    start: "2026-06-01",
    target: "2026-07-31",
    projected: "2026-08-07",
    progress: 0.12,
    progressLabel: "140 万 / 1,180 万条",
    status: "3 个服务等待 Node 22 迁移",
    working: true,
    after: "node",
  },
  {
    id: "docs",
    name: "把文档翻译成 6 种语言",
    agent: writer,
    icon: <Globe />,
    start: "2026-04-06",
    target: "2026-07-03",
    progress: 0.64,
    progressLabel: "已完成 4 种语言",
    status: "日语 · 212 / 340 页",
    working: true,
    history: [0.04, 0.09, 0.18, 0.24, 0.29, 0.4, 0.49, 0.55, 0.62],
    milestones: [
      { date: "2026-05-08", label: "首批译文发布" },
      { date: "2026-06-19", label: "术语校对" },
    ],
  },
  {
    id: "review",
    name: "对 340 个合并请求进行安全审查",
    icon: <ShieldCheck />,
    agent: { id: "reviewer", name: "审查助手", color: "oklch(from var(--ui-primary) l c 355)" },
    start: "2026-05-04",
    target: "2026-07-03",
    progress: 0.55,
    progressLabel: "187 / 340 个合并请求",
    status: "等待批准 3 项依赖升级",
    needs: { text: "3 项依赖升级需要你确认", action: "批准升级" },
  },
  {
    id: "notes",
    name: "撰写 v4 发布说明",
    icon: <FileText />,
    agent: writer,
    start: "2026-07-13",
    target: "2026-08-07",
    progress: 0,
    progressLabel: "文档与审查完成后开始",
    status: "排队中",
    after: ["docs", "review"],
  },
  {
    id: "churn",
    name: "第二季度客户流失分析",
    icon: <ChartColumn />,
    agent: { id: "analyst", name: "分析助手", color: "var(--ui-warning)" },
    start: "2026-03-16",
    target: "2026-06-05",
    projected: "2026-06-03",
    progress: 1,
    progressLabel: "报告已发送给 4 人",
    status: "已标记 3 个高风险账户",
  },
];

export const RELEASE_LANES: AgentRoadmapItem[] = [
  {
    id: "prepare",
    name: "准备发布候选版本",
    agent: { id: "release", name: "发布助手" },
    start: "2026-06-01",
    target: "2026-06-06",
    progress: 1,
  },
  {
    id: "verify",
    name: "跨浏览器回归测试",
    agent: { id: "verify", name: "测试助手", color: "var(--ui-success)" },
    start: "2026-06-08",
    target: "2026-06-16",
    projected: "2026-06-18",
    progress: 0.45,
    working: true,
    after: "prepare",
    milestones: [
      { date: "2026-06-10", label: "桌面端通过" },
      { date: "2026-06-15", label: "移动端验收" },
    ],
    status: "正在运行移动端用例",
  },
  {
    id: "publish",
    name: "分批上线",
    agent: { id: "release", name: "发布助手" },
    start: "2026-06-20",
    target: "2026-06-24",
    progress: 0,
    after: "verify",
  },
];

/** 业务接口返回的原始结构：项目管理工具里的里程碑 */
export interface PlanTicket {
  key: string;
  summary: string;
  assignee: string;
  starts_on: string;
  due_on: string;
  forecast_on?: string;
  completion: number;
  blocked_by?: string;
}

export const PLAN_TICKETS: PlanTicket[] = [
  {
    key: "SDK-1",
    summary: "Generate SDK from OpenAPI",
    assignee: "Codegen bot",
    starts_on: "2026-06-01",
    due_on: "2026-06-10",
    completion: 1,
  },
  {
    key: "SDK-2",
    summary: "Write SDK docs",
    assignee: "Docs bot",
    starts_on: "2026-06-08",
    due_on: "2026-06-17",
    forecast_on: "2026-06-19",
    completion: 0.45,
    blocked_by: "SDK-1",
  },
  {
    key: "SDK-3",
    summary: "Publish to npm",
    assignee: "Release bot",
    starts_on: "2026-06-18",
    due_on: "2026-06-22",
    completion: 0,
    blocked_by: "SDK-2",
  },
];

export const toRoadmapLanes = (tickets: PlanTicket[]): AgentRoadmapItem[] =>
  tickets.map((ticket) => ({
    id: ticket.key,
    name: ticket.summary,
    agent: { id: ticket.assignee, name: ticket.assignee },
    start: ticket.starts_on,
    target: ticket.due_on,
    projected: ticket.forecast_on,
    progress: ticket.completion,
    after: ticket.blocked_by,
  }));
