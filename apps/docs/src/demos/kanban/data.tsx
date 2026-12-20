/**
 * Kanban 示例数据。正式组件不内置任何看板数据，这里的数据只服务于展示站示例。
 */
import type { KanbanCardItem, KanbanColumnItem, KanbanData } from "@matt-ui/ui";
import { CheckCircle2, Circle, CircleDot } from "lucide-react";

/** 基础看板：产品研发任务 */
export const BASIC_COLUMNS: KanbanColumnItem[] = [
  { id: "backlog", title: "待规划" },
  { id: "in-progress", title: "进行中" },
  { id: "done", title: "已完成" },
];

export const BASIC_TASKS: KanbanCardItem[] = [
  {
    id: "k-1",
    columnId: "backlog",
    title: "接入身份认证流程",
    priority: "high",
    assignee: "林砚",
    meta: "1月10日",
  },
  {
    id: "k-2",
    columnId: "backlog",
    title: "编写核心 API 接口文档",
    priority: "medium",
    assignee: "周白",
    meta: "1月15日",
  },
  {
    id: "k-3",
    columnId: "backlog",
    title: "补齐组件交互单元测试",
    priority: "low",
    assignee: "陈松",
    meta: "1月20日",
  },
  {
    id: "k-4",
    columnId: "in-progress",
    title: "统一设计系统语义 Token",
    priority: "high",
    assignee: "许青",
    meta: "8月25日",
  },
  {
    id: "k-5",
    columnId: "in-progress",
    title: "实现暗黑模式主题切换",
    priority: "medium",
    assignee: "沈陶",
    meta: "8月25日",
  },
  {
    id: "k-6",
    columnId: "done",
    title: "搭建工作区工程骨架",
    priority: "high",
    assignee: "林砚",
    meta: "9月25日",
  },
  {
    id: "k-7",
    columnId: "done",
    title: "完成首次仓库初始化",
    priority: "low",
    assignee: "周白",
    meta: "9月20日",
  },
];

/** 描边徽章示例 */
export const OUTLINED_COLUMNS: KanbanColumnItem[] = [
  { id: "backlog", title: "待规划" },
  { id: "in-progress", title: "进行中" },
  { id: "done", title: "已完成" },
];

export const OUTLINED_TASKS: KanbanCardItem[] = [
  {
    id: "o-1",
    columnId: "backlog",
    title: "优化首屏字体加载策略",
    priority: "high",
    assignee: "林砚",
    meta: "2月04日",
  },
  {
    id: "o-2",
    columnId: "backlog",
    title: "梳理键盘焦点循环规则",
    priority: "medium",
    assignee: "周白",
    meta: "2月08日",
  },
  {
    id: "o-3",
    columnId: "in-progress",
    title: "重构拖拽排序事件流",
    priority: "high",
    assignee: "许青",
    meta: "2月12日",
  },
  {
    id: "o-4",
    columnId: "in-progress",
    title: "校对深色模式边框对比度",
    priority: "low",
    assignee: "沈陶",
    meta: "2月14日",
  },
  {
    id: "o-5",
    columnId: "done",
    title: "发布 CLI 源码分发脚本",
    priority: "medium",
    assignee: "陈松",
    meta: "2月01日",
  },
];

/** 框架列示例：列头带状态图标 */
export const FRAME_COLUMNS: KanbanColumnItem[] = [
  { id: "todo", title: "待处理", icon: <Circle className="size-3.5" /> },
  { id: "doing", title: "进行中", icon: <CircleDot className="size-3.5" /> },
  { id: "done", title: "已完成", icon: <CheckCircle2 className="size-3.5" /> },
];

export const FRAME_TASKS: KanbanCardItem[] = [
  { id: "f-1", columnId: "todo", title: "完善组件间距与圆角规范", tags: ["设计"] },
  { id: "f-2", columnId: "todo", title: "配置自动化构建缓存策略", tags: ["工程"] },
  { id: "f-3", columnId: "todo", title: "补充无障碍 Axe 端到端用例", tags: ["测试"] },
  { id: "f-4", columnId: "doing", title: "实现跨列与同列平滑拖放", tags: ["前端"] },
  { id: "f-5", columnId: "doing", title: "接入 Registry 元数据校验", tags: ["后端"] },
  { id: "f-6", columnId: "done", title: "确定多框架共享内核接口", tags: ["设计"] },
];

/** 堆叠进度示例 */
export const PROGRESS_COLUMNS: KanbanColumnItem[] = [
  { id: "scope", title: "需求梳理", description: "正在拆解边界与验收条件" },
  { id: "build", title: "研发交付", description: "编码实现与联调验证" },
  { id: "ship", title: "已上线", description: "完成验收并同步文档" },
];

export const PROGRESS_TASKS: KanbanCardItem[] = [
  { id: "s-1", columnId: "scope", title: "梳理甘特图按月刻度算法", assignee: "林砚", progress: 25 },
  {
    id: "s-2",
    columnId: "scope",
    title: "设计日程日历议程视图结构",
    assignee: "许青",
    progress: 40,
  },
  { id: "s-3", columnId: "build", title: "封装多条件筛选胶囊组件", assignee: "周白", progress: 70 },
  {
    id: "s-4",
    columnId: "build",
    title: "完善代码高亮与 Diff 行标注",
    assignee: "沈陶",
    progress: 85,
  },
  {
    id: "s-5",
    columnId: "ship",
    title: "发布轮播与缩略图联动原语",
    assignee: "陈松",
    progress: 100,
  },
];

/** 功能路线图 */
export const ROADMAP_COLUMNS: KanbanColumnItem[] = [
  { id: "planned", title: "规划中", tone: "info", showDot: true },
  { id: "building", title: "构建中", tone: "warning", showDot: true },
  { id: "shipped", title: "已发布", tone: "success", showDot: true },
];

export const ROADMAP_ITEMS: KanbanCardItem[] = [
  {
    id: "r-1",
    columnId: "planned",
    title: "可视化主题 Token 编辑器",
    summary: "支持在线微调色彩与圆角并一键导出 CSS 变量。",
    progress: 15,
    votes: 42,
  },
  {
    id: "r-2",
    columnId: "planned",
    title: "命令面板快捷键自定义",
    summary: "允许宿主应用覆写全局唤起热键与命令分组。",
    progress: 20,
    votes: 28,
  },
  {
    id: "r-3",
    columnId: "building",
    title: "Web Components 跨框架对齐",
    summary: "同步核心交互控件的 Light DOM 表单参与能力。",
    progress: 68,
    votes: 64,
  },
  {
    id: "r-4",
    columnId: "shipped",
    title: "多视图事件日程与甘特图",
    summary: "零第三方日期库依赖，完整支持双主题无障碍校验。",
    progress: 100,
    votes: 91,
  },
];

/** 乐观更新示例 */
export const OPTIMISTIC_COLUMNS: KanbanColumnItem[] = [
  { id: "todo", title: "待处理" },
  { id: "doing", title: "进行中" },
  { id: "done", title: "已完成" },
];

export const OPTIMISTIC_ITEMS: KanbanCardItem[] = [
  { id: "op-1", columnId: "todo", title: "同步服务端排序接口", priority: "high" },
  { id: "op-2", columnId: "todo", title: "增加断网重试提示", priority: "medium" },
  { id: "op-3", columnId: "doing", title: "校验并发冲突回滚", priority: "high" },
  { id: "op-4", columnId: "done", title: "接入本地乐观状态快照", priority: "low" },
];

/** 工单系统返回的原始结构：字段命名由你的后端决定 */
export interface TicketBoardResponse {
  stages: { key: string; label: string; limit?: number }[];
  tickets: {
    number: number;
    stage: string;
    subject: string;
    severity: "p0" | "p1" | "p2" | "p3";
    owner?: { name: string };
    due?: string;
  }[];
}

export const TICKET_BOARD_RESPONSE: TicketBoardResponse = {
  stages: [
    { key: "triage", label: "Triage" },
    { key: "fixing", label: "Fixing", limit: 2 },
    { key: "verified", label: "Verified" },
  ],
  tickets: [
    {
      number: 1042,
      stage: "triage",
      subject: "Checkout button unresponsive on iOS",
      severity: "p0",
      owner: { name: "Ava" },
      due: "Dec 21",
    },
    { number: 1043, stage: "triage", subject: "Typo in onboarding email", severity: "p3" },
    {
      number: 1038,
      stage: "fixing",
      subject: "Session expires during upload",
      severity: "p1",
      owner: { name: "Leo" },
      due: "Dec 22",
    },
    {
      number: 1036,
      stage: "fixing",
      subject: "Dark mode chart legend contrast",
      severity: "p2",
      owner: { name: "Mia" },
    },
    {
      number: 1031,
      stage: "fixing",
      subject: "Search results flicker",
      severity: "p2",
      owner: { name: "Ava" },
    },
    {
      number: 1027,
      stage: "verified",
      subject: "CSV export drops last row",
      severity: "p1",
      owner: { name: "Leo" },
      due: "Dec 18",
    },
  ],
};

const SEVERITY_TO_PRIORITY = { p0: "urgent", p1: "high", p2: "medium", p3: "low" } as const;

/** 把工单系统的阶段与工单转换为看板数据模型 */
export const toKanbanData = (res: TicketBoardResponse): KanbanData => ({
  columns: res.stages.map((stage) => ({
    id: stage.key,
    title: stage.label,
    wipLimit: stage.limit,
  })),
  items: res.tickets.map((ticket) => ({
    id: String(ticket.number),
    columnId: ticket.stage,
    title: `#${ticket.number} ${ticket.subject}`,
    priority: SEVERITY_TO_PRIORITY[ticket.severity],
    assignee: ticket.owner?.name,
    meta: ticket.due,
  })),
});
