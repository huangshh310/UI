import type { ComponentDoc } from "./registry.types";

export const AGENT_ROADMAP_DOC: ComponentDoc = {
  slug: "agent-roadmap",
  name: "AgentRoadmap",
  description:
    "智能体任务路线图，按日或周查看进度、里程碑和前置依赖，粉色虚线标出预计延期的区间。泳道由使用者提供并可经 adapter 转换，待办操作经 onAction 交给业务处理，支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-roadmap",
  usage: `import { AgentRoadmap, type AgentRoadmapItem } from "@/components/ui/agent-roadmap";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface PlanTicket {
  key: string;
  summary: string;
  assignee: string;
  starts_on: string;
  due_on: string;
  completion: number;
  blocked_by?: string;
}

const toLanes = (tickets: PlanTicket[]): AgentRoadmapItem[] =>
  tickets.map((t) => ({
    id: t.key,
    name: t.summary,
    agent: { id: t.assignee, name: t.assignee },
    start: t.starts_on,
    target: t.due_on,
    progress: t.completion,
    after: t.blocked_by,
  }));

export function LaunchRoadmap({ tickets, isLoading, error, refetch }: {
  tickets?: PlanTicket[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentRoadmap
      title="SDK 发布"
      data={tickets}
      adapter={toLanes}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onOpen={(lane) => track("roadmap_open", lane.id)}
      onAction={(lane) => api.approve(lane.id).then(refetch)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "跨月排期与前置依赖",
      description:
        "横向滚动查看排期。点击仓库迁移任务查看每周进度，或打开安全审查任务批准依赖升级；批准由示例在 onAction 回调里更新数据。",
      file: "agent-roadmap/basic.tsx",
    },
    {
      slug: "days",
      name: "按日查看发布计划",
      description: "八周以内按日显示。实心菱形表示进度已到达的里程碑，空心菱形表示后续节点。",
      file: "agent-roadmap/days.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动数据区域的加载骨架、空态与带重试的错误态，标题在各状态下保持可见。",
      file: "agent-roadmap/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入项目管理工具的里程碑，adapter 转换为 AgentRoadmapItem[]；同时演示 formatDate 与英文 labels。",
      file: "agent-roadmap/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentRoadmapItem[] | TSource",
      defaultValue: "—",
      description:
        "泳道数组，数组顺序决定行序。每项包含 id、name、agent（{ id, name, color? }）、start、target（YYYY-MM-DD）与 progress（0~1），可选 projected、health（on-track / at-risk / off-track / waiting / done）、progressLabel、status、working、history（每周累计进度，至少两项时详情显示趋势）、after（前置任务 id）、milestones、needs（{ text, action } 待办）与 icon；缺省或区间内无任务时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentRoadmapItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentRoadmapItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时区间内有任务为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"路线图"',
      description: "标题；设为空字符串隐藏摘要栏。",
    },
    {
      name: "from",
      type: "string",
      defaultValue: "最早任务前一周",
      description: "时间轴起始日期（YYYY-MM-DD，包含当天）。",
    },
    {
      name: "to",
      type: "string",
      defaultValue: "最晚任务后一周",
      description: "时间轴结束日期（包含当天）。",
    },
    {
      name: "today",
      type: "string",
      defaultValue: "本地今天",
      description: "今天的日期，首次打开时定位到今天。",
    },
    {
      name: "formatDate",
      type: "(date: Date) => string",
      defaultValue: "「5月15日」",
      description: "覆盖时间轴今天标记、详情与无障碍名称中的日期格式（传入 UTC 零点的日期）。",
    },
    {
      name: "labels",
      type: "Partial<AgentRoadmapLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案（延期与待处理统计、健康度、日期标签、月份、延期时长与状态文案等）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onOpen",
      type: "(lane: AgentRoadmapItem) => void",
      defaultValue: "—",
      description: "点击或按键打开任务详情时触发。",
    },
    {
      name: "onAction",
      type: "(lane: AgentRoadmapItem) => void",
      defaultValue: "—",
      description:
        "点击详情中的待办按钮（needs.action）时触发，由调用方更新任务；未提供时不渲染按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "加载态标记 aria-busy，错误态以 role=alert 播报并可重试；标题栏在各状态下保持可见。",
    "Tab 进入任务列表，上下方向键切换任务，Home 和 End 跳转到首尾。",
    "Enter 或空格切换详情，Tab 进入待办操作，Escape 关闭并返回任务。",
    "日期从左到右排列，任务名称自动识别文字方向。减少动态效果时直接呈现最终状态。",
  ],
};
