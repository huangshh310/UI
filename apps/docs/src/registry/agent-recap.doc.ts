import type { ComponentDoc } from "./registry.types";

export const AGENT_RECAP_DOC: ComponentDoc = {
  slug: "agent-recap",
  name: "AgentRecap",
  description:
    "回放离线期间的智能体活动，按待处理、失败和已完成分栏查看任务。事件由使用者提供并可经 adapter 转换；审批、重试、撤销与重做经回调交给业务处理，成功后卡片才切换状态；支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-recap",
  usage: `import { AgentRecap, type AgentRecapItem } from "@/components/ui/agent-recap";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface AutomationRun {
  run_id: string;
  finished_at: string;
  result: "approval_required" | "error" | "success";
  name: string;
}

const KIND = { approval_required: "needs", error: "failed", success: "done" } as const;

const toRecap = (runs: AutomationRun[]): AgentRecapItem[] =>
  runs.map((run) => ({ id: run.run_id, at: run.finished_at, kind: KIND[run.result], title: run.name }));

export function NightlyRecap({ runs, isLoading, error, refetch, lastSeenAt }: {
  runs?: AutomationRun[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  lastSeenAt: string;
}) {
  return (
    <AgentRecap
      since={lastSeenAt}
      data={runs}
      adapter={toRecap}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      // 返回 Promise：完成后卡片切换为已处理，失败时保持原状
      onAction={(item, action) =>
        action === "review" ? openRun(item.id) : api.resolveRun(item.id)
      }
      onUndo={(item) => api.revertRun(item.id)}
      onRedo={(item) => api.resolveRun(item.id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "夜间任务回顾",
      description:
        "悬停或聚焦卡片，在曲线上定位事件。查看退款详情、批准申请或重试同步后，卡片留在原位，顶部统计随之更新；所有操作都由示例的回调模拟业务接口完成。",
      file: "agent-recap/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动数据区域的加载骨架、空态与带重试的错误态，标题在各状态下保持可见。",
      file: "agent-recap/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入自动化运行日志，adapter 转换为 AgentRecapItem[]；同时演示 locale 与英文 labels。",
      file: "agent-recap/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentRecapItem[] | TSource",
      defaultValue: "—",
      description:
        "事件数组：每项包含唯一 id、时间 at、类型 kind（needs、failed、done）和标题 title，可传 detail、logo、count、action 和 doneLabel；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentRecapItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentRecapItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有事件为 success，否则为 empty。",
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
      name: "since",
      type: "Date | string | number",
      defaultValue: "必填",
      description: "回顾区间的起始时间（包含端点），数字按毫秒时间戳处理。",
    },
    {
      name: "until",
      type: "Date | string | number",
      defaultValue: "打开时刻",
      description: "回顾区间的结束时间（包含端点）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"你离开期间"',
      description: "面板标题，同时作为区域的可访问名称。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "3",
      description: "每栏最多显示的卡片数。计数与曲线包含区间内的全部任务，批量任务计作一项。",
    },
    {
      name: "replay",
      type: "number",
      defaultValue: "1800",
      description: "初次回放的毫秒数。设为 0 直接显示全部内容。",
    },
    {
      name: "locale",
      type: "string",
      defaultValue: "运行环境地区",
      description: "默认时间与数量格式化使用的区域设置。",
    },
    {
      name: "formatDate",
      type: "(date: Date) => string",
      defaultValue: "—",
      description: "覆盖时间格式化（时间轴、卡片时间与起始时间）。",
    },
    {
      name: "labels",
      type: "Partial<AgentRecapLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（分类名、操作按钮、结果标签、时长、播报与状态文案等）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onAction",
      type: '(item: AgentRecapItem, action: "primary" | "review") => void | Promise<unknown>',
      defaultValue: "—",
      description:
        "查看触发 review，主操作（处理、重试）触发 primary。等待期间锁定当前卡片，操作失败时保留原状态；未提供时不渲染查看与主操作按钮。",
    },
    {
      name: "onUndo",
      type: "(item: AgentRecapItem) => void | Promise<unknown>",
      defaultValue: "—",
      description: "撤销已处理或已完成的事件，成功后恢复原按钮；未提供时不渲染撤销按钮。",
    },
    {
      name: "onRedo",
      type: "(item: AgentRecapItem) => void | Promise<unknown>",
      defaultValue: "—",
      description: "重做已撤销的完成事件；未提供时不渲染重做按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "根节点以标题命名，加载态标记 aria-busy，错误态以 role=alert 播报；只有提供了回调的操作才渲染按钮。",
    "使用 Tab 依次聚焦操作，按 Enter 或空格执行。主操作完成后焦点保留在撤销按钮上。",
    "按钮名称包含任务标题，操作结果由实时区域播报。曲线仅作视觉提示，任务卡提供对应时间和内容。",
    "系统开启减少动态效果时跳过回放。面板宽度小于 640px 时按单列排列。",
  ],
};
