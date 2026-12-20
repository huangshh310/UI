import type { ComponentDoc } from "./registry.types";

export const AGENT_INBOX_DOC: ComponentDoc = {
  slug: "agent-inbox",
  name: "Agent Inbox",
  description:
    "三列看板式的智能体任务收件箱：任务由使用者提供并可经 adapter 转换，任务卡含实时时长、步骤与工具指标；批准、拒绝、重试与打开只触发回调，使用者更新数据后卡片显示确认对勾并以滑入动画换栏；支持看板 / 列表双视图、受控展开与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-inbox",
  createdAt: "2026-12-12",
  usage: `import { AgentInbox, type AgentInboxTask } from "@/components/ui/agent-inbox";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface JobRecord {
  job_id: string;
  summary: string;
  state: "awaiting_review" | "in_progress" | "completed" | "errored";
}

const STATUS = {
  awaiting_review: "needs-you",
  errored: "needs-you",
  in_progress: "running",
  completed: "done",
} as const;

const toTasks = (rows: JobRecord[]): AgentInboxTask[] =>
  rows.map((row) => ({
    id: row.job_id,
    title: row.summary,
    status: STATUS[row.state],
    failed: row.state === "errored",
  }));

export function JobsInbox({ rows, isLoading, error, refetch }: {
  rows?: JobRecord[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentInbox
      data={rows}
      adapter={toTasks}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      // 回调可返回 Promise：完成后显示确认徽标，任务换栏由你刷新数据完成
      onApprove={(id) => api.approveJob(id).then(refetch)}
      onReject={(id) => api.rejectJob(id).then(refetch)}
      onRetryTask={(id) => api.rerunJob(id).then(refetch)}
      onOpen={(id) => router.push(\`/jobs/\${id}\`)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三列看板智能体收件箱",
      description:
        "待确认列含失败任务与待批准任务，运行中任务的时长每秒递增；批准、拒绝与重试只触发回调，示例在回调里更新任务数据，卡片随之滑入对应分栏。",
      file: "agent-inbox/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动数据区域的加载骨架、空态与带重试的错误态，标题在各状态下保持可见。",
      file: "agent-inbox/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入工单接口的原始记录，adapter 转换为 AgentInboxTask[]；同时演示列表视图与英文 labels。",
      file: "agent-inbox/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentInboxTask[] | TSource",
      defaultValue: "—",
      description:
        "任务数组，含 title、status、model、steps（字符串或 { label, time }）、tools、failed 与 startedAt；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentInboxTask[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentInboxTask[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有任务为 success，否则为 empty。",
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
      defaultValue: '"智能体收件箱"',
      description: "面板标题，同时作为区域的可访问名称。",
    },
    { name: "crumb", type: "ReactNode", defaultValue: '"Agents"', description: "面包屑前缀。" },
    {
      name: "view",
      type: '"board" | "list"',
      defaultValue: "—",
      description: "受控视图形态。",
    },
    {
      name: "defaultView",
      type: '"board" | "list"',
      defaultValue: '"board"',
      description: "非受控初始视图。",
    },
    {
      name: "expanded",
      type: "string[]",
      defaultValue: "—",
      description: "受控的已展开任务 id。",
    },
    {
      name: "defaultExpanded",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控的初始展开任务 id。",
    },
    {
      name: "labels",
      type: "Partial<AgentInboxLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案（视图、分栏名、批准 / 拒绝 / 重试 / 打开、失败标记与状态文案等）。",
    },
    {
      name: "formatElapsed",
      type: "(seconds: number) => string",
      defaultValue: "`1m 05s`",
      description: "覆盖运行中任务实时时长的格式化。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onViewChange",
      type: "(view: AgentInboxView) => void",
      defaultValue: "—",
      description: "切换视图时触发。",
    },
    {
      name: "onExpandedChange",
      type: "(expanded: string[]) => void",
      defaultValue: "—",
      description: "展开或收起任务卡时触发。",
    },
    {
      name: "onApprove",
      type: "(id: string) => void | Promise<void>",
      defaultValue: "—",
      description:
        "批准待确认任务；返回的 Promise 完成后显示确认对勾。任务换栏由使用者更新 data 完成；未提供时不渲染批准按钮。",
    },
    {
      name: "onReject",
      type: "(id: string) => void | Promise<void>",
      defaultValue: "—",
      description: "拒绝待确认任务；未提供时不渲染拒绝按钮。",
    },
    {
      name: "onRetryTask",
      type: "(id: string) => void | Promise<void>",
      defaultValue: "—",
      description: "重试失败或运行中任务；未提供时不渲染重试按钮。",
    },
    {
      name: "onOpen",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "打开任务详情；未提供时不渲染打开按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "根节点以标题命名（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报；每个分栏是以列名命名的 section，任务使用 article；视图切换为 aria-pressed 的分段控件。",
    "展开 / 收起使用带 aria-expanded 的 chevron 按钮，卡片点击展开会忽略内部按钮的冒泡。",
    "展开区收起时高度归零且设置 inert，防止焦点进入隐藏内容。",
    "运行中卡片的脉冲省略号、滑入动画与确认徽标在 prefers-reduced-motion 下关闭。",
    "状态同时使用像素星号颜色与文字徽章表达，数字使用 tabular-nums。",
  ],
};
