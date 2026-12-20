import type { ComponentDoc } from "./registry.types";

export const AGENT_ORG_CHART_DOC: ComponentDoc = {
  slug: "agent-org-chart",
  name: "AgentOrgChart",
  description:
    "以双层卡片与汇报连线展示人类负责人与 AI 智能体的组织架构，升级请求沿汇报链向上传递并在负责人卡片中直接批准或回复。节点与升级请求由使用者提供并可经 adapter 转换，支持受控详情选择与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-org-chart",
  usage: `import { AgentOrgChart, type AgentOrgChartData } from "@/components/ui/agent-org-chart";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface DirectoryResponse {
  members: { uid: string; name: string; title: string; manager?: string }[];
  bots: { id: string; name: string; owner: string; busy: boolean }[];
  pending: { ticket: string; bot: string; summary: string }[];
}

const toOrgChart = (res: DirectoryResponse): AgentOrgChartData => ({
  nodes: [
    ...res.members.map((m) => ({ id: m.uid, kind: "person" as const, name: m.name, role: m.title, parent: m.manager })),
    ...res.bots.map((b) => ({
      id: b.id,
      kind: "agent" as const,
      name: b.name,
      parent: b.owner,
      status: b.busy ? ("working" as const) : ("idle" as const),
    })),
  ],
  escalations: res.pending.map((p) => ({ id: p.ticket, from: p.bot, label: p.summary })),
});

export function Team({ response, isLoading, error, refetch }: {
  response?: DirectoryResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentOrgChart
      title="运营团队"
      data={response}
      adapter={toOrgChart}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onApprove={(escalation) => approveTicket(escalation.id)}
      onReply={(escalation) => openReply(escalation.id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "人与智能体混合组织架构",
      description:
        "展示三级汇报关系与子智能体结构；退款助手发起升级时，琥珀连线沿汇报链向上亮起并提示负责人周诺审批。",
      file: "agent-org-chart/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动架构图区域的加载骨架、空态与带重试的错误态；标题在各状态下保持可见。",
      file: "agent-org-chart/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入目录接口与受控详情",
      description:
        "data 直接传入 HR 目录接口的原始结构，adapter 转换为 AgentOrgChartData；同时演示受控 selectedId 与英文 labels 覆盖。",
      file: "agent-org-chart/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentOrgChartData | TSource",
      defaultValue: "—",
      description:
        "组织数据 { nodes, escalations? }：节点 { id, kind, name, parent?, role?, avatar?, model?, logo?, tools?, status?, task?, color? }，升级请求 { id, from, to?, label? }；未指定 to 时自动路由到最近的人类负责人，缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentOrgChartData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentOrgChartData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有节点为 success，无节点为 empty。",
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
      defaultValue: '"组织架构"',
      description: "顶部标题，同时作为区域与树的可访问名称。",
    },
    {
      name: "selectedId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的详情节点 id，null 表示关闭。",
    },
    {
      name: "defaultSelectedId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始详情节点 id。",
    },
    {
      name: "labels",
      type: "Partial<AgentOrgChartLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖统计栏、卡片脚注、状态、详情字段、审批按钮、读屏播报与数据状态等内部文案。",
    },
    {
      name: "onSelectedIdChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "打开或关闭节点详情时回调，关闭时为 null。",
    },
    {
      name: "onApprove",
      type: "(escalation: OrgEscalation) => void",
      defaultValue: "—",
      description: "提供时负责人详情的升级条渲染「批准」按钮，点击后回调对应升级项。",
    },
    {
      name: "onReply",
      type: "(escalation: OrgEscalation) => void",
      defaultValue: "—",
      description: "提供时负责人详情的升级条渲染「回复」按钮，点击后回调对应升级项。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "区域与树均以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "基于 WAI-ARIA Tree 模式，整个架构图仅占一个 Tab 停靠点，方向键与 Home/End 在层级与同级卡片间移动。",
    "点击或按 Enter/Space 打开卡片详情；包含升级请求且提供 onApprove 时，焦点自动移至「批准」按钮；Escape 关闭并归还焦点。",
    "新增升级请求通过 aria-live='polite' 区域播报；宽容器展示树图，窄容器自动切换为带汇报线的缩进列表。",
  ],
};
