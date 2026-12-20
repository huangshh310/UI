import type { ComponentDoc } from "./registry.types";

export const AGENT_CREW_DOC: ComponentDoc = {
  slug: "agent-crew",
  name: "Agent Crew",
  description:
    "从负责人到工具助手，沿树状连线查看智能体之间的任务交接。数据由使用者提供并可经 adapter 从自有接口转换，支持加载 / 空 / 错误状态、项目切换与人工干预。",
  category: "ai",
  registryName: "agent-crew",
  usage: `import { AgentCrew, type AgentCrewData, type CrewAction, type CrewAgent } from "@/components/ui/agent-crew";

interface CrewApiResponse {
  leader: CrewAgent;
  transfers: { id: string; from: string; to: string; note?: string }[];
}

const toCrewData = (res: CrewApiResponse): AgentCrewData => ({
  root: res.leader,
  handoffs: res.transfers.map((t) => ({ id: t.id, from: t.from, to: t.to, label: t.note })),
});

export function Demo({ response, isLoading, error, refetch, onSteer }: {
  response?: CrewApiResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onSteer: (agent: CrewAgent, action: CrewAction, message?: string) => void;
}) {
  return (
    <AgentCrew
      title="修复结算异常"
      data={response}
      adapter={toCrewData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSteer={onSteer}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "项目切换与任务交接",
      description:
        "打开「研发」卡片可暂停或恢复工作。切换到「迁移订单数据」可批准或拒绝导入，也可重试失败的账单校验。操作只更新本地示例。",
      file: "agent-crew/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动团队区域的加载骨架、空态与带重试的错误态；标题栏保持可见。",
      file: "agent-crew/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有调度接口",
      description: "data 直接传入原始调度响应，adapter 转换为 AgentCrewData 并自定义英文文案。",
      file: "agent-crew/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentCrewData | TSource",
      defaultValue: "—",
      description: "智能体团队数据，包含根节点 root 与可选交接记录 handoffs；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentCrewData",
      defaultValue: "—",
      description: "将自有接口数据转换为 AgentCrewData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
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
      name: "labels",
      type: "Partial<AgentCrewLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部状态标签、操作按钮、计数、播报与数据状态文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"智能体团队"',
      description: "单个项目的标题；使用项目切换器时展示当前项目名称。",
    },
    {
      name: "projects",
      type: "readonly CrewProject[]",
      defaultValue: "—",
      description: "可切换的项目列表，每项提供 id、name 与可选统计 working、needsYou。",
    },
    {
      name: "project",
      type: "string",
      defaultValue: "—",
      description: "受控的当前项目 id。",
    },
    {
      name: "defaultProject",
      type: "string",
      defaultValue: "projects[0].id",
      description: "非受控的初始项目 id。",
    },
    {
      name: "onProjectChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换项目时触发，回调目标项目 id。",
    },
    {
      name: "onSteer",
      type: "(agent: CrewAgent, action: CrewAction, message?: string) => void",
      defaultValue: "—",
      description: "提供后在卡片详情显示干预操作与消息输入框；未提供时不渲染动作入口。",
    },
    {
      name: "onSelect",
      type: "(agent: CrewAgent) => void",
      defaultValue: "—",
      description: "打开智能体卡片详情时触发。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "本地数字格式",
      description: "覆盖详情中的费用格式化。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "紧凑千/百万格式",
      description: "覆盖上下文与 Token 数量格式化。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置分支色板",
      description: "覆盖各分支连线与智能体图标配色。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式。",
    },
  ],
  accessibility: [
    "使用 Tab 进入智能体树，方向键在卡片间移动，Home 和 End 跳到首尾。卡片名称包含状态、当前活动和上下文用量。",
    "按 Enter 或空格打开卡片详情，Tab 可聚焦操作按钮。按 Esc 退出消息输入，再按 Esc 关闭详情并返回卡片。",
    "在项目列表中使用上下方向键选择，按 Enter 切换，按 Esc 取消。",
    "交接和操作结果通过实时区域播报；加载态标记 aria-busy，错误态以 role=alert 播报。",
  ],
};
