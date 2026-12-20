import type { ComponentDoc } from "./registry.types";

export const AGENT_ACTIVITY_LOG_DOC: ComponentDoc = {
  slug: "agent-activity-log",
  name: "Agent Activity Log",
  description:
    "按时间查看智能体的操作、文件变更和测试结果。数据由使用者提供并可经 adapter 转换；子任务沿独立分支展开并在合并点回到主线，审批操作经回调交给调用方处理，支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-activity-log",
  usage: `import { AgentActivityLog, type AgentActivityLogData } from "@/components/ui/agent-activity-log";

interface AuditResponse {
  actors: { id: string; displayName: string }[];
  events: { seq: string; type: "tool" | "test" | "ask"; text: string; branch?: string }[];
}

const toActivityLog = (res: AuditResponse): AgentActivityLogData => ({
  agents: res.actors.map((actor) => ({ id: actor.id, name: actor.displayName })),
  entries: res.events.map((item) => ({
    id: item.seq,
    kind: item.type,
    action: item.text,
    thread: item.branch,
  })),
});

export function ReleaseLog({ response, isLoading, error, refetch, onApprove }: {
  response?: AuditResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onApprove: (entryId: string, answer: "approved" | "denied") => void;
}) {
  return (
    <AgentActivityLog
      title="活动日志"
      task="版本发布"
      data={response}
      adapter={toActivityLog}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAnswer={(entry, answer) => onApprove(entry.id, answer)}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "并行开发与发布审批",
      description: "观察两个子任务的分支与合并，或跳到审批选择批准或暂缓。示例只更新本地记录。",
      file: "agent-activity-log/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动日志区域的加载骨架、空态与带重试的错误态，标题栏在各状态下保持可见。",
      file: "agent-activity-log/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入发布流水线审计响应，adapter 转换为 AgentActivityLogData，同时演示 formatDate 与英文 labels。",
      file: "agent-activity-log/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentActivityLogData | TSource",
      defaultValue: "—",
      description: "日志数据，包含 entries 与可选 agents；缺省或 entries 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentActivityLogData",
      defaultValue: "—",
      description: "将业务接口数据转换为 AgentActivityLogData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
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
      defaultValue: '"活动日志"',
      description: "标题栏名称。",
    },
    {
      name: "task",
      type: "ReactNode",
      defaultValue: "—",
      description: "任务名称，窄屏下隐藏。",
    },
    {
      name: "formatDate",
      type: "(at: Date) => string",
      defaultValue: "运行环境时分",
      description: "格式化每条记录的 at 时间。",
    },
    {
      name: "labels",
      type: "Partial<AgentActivityLogLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖内部全部用户可见文案（审批按钮、状态标签、记录计数及空/加载/错误文案）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加样式类名。",
    },
    {
      name: "onAnswer",
      type: "(entry: AgentActivityEntry, answer: AgentActivityAnswer) => void",
      defaultValue: "—",
      description: "选择批准或暂缓时触发；未提供时不渲染审批按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发；未提供时不渲染重试按钮。",
    },
  ],
  accessibility: [
    "使用 Tab 聚焦日志，方向键滚动。向上阅读时暂停跟随，回到底部后继续跟随新记录。",
    "链接和审批按钮支持键盘操作。加载态标记 aria-busy，错误态以 role=alert 播报。",
    "开启减弱动态效果时停止节点脉冲和文字动画。",
  ],
};
