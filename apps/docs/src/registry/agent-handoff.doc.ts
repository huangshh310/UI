import type { ComponentDoc } from "./registry.types";

export const AGENT_HANDOFF_DOC: ComponentDoc = {
  slug: "agent-handoff",
  name: "Agent Handoff",
  description:
    "沿箭头查看任务从哪个代理交给了谁。数据由使用者提供并可经 adapter 转换，展开交接记录核对传递的上下文；支持加载 / 空 / 错误状态，分配与恢复经回调交给业务处理。",
  category: "ai",
  registryName: "agent-handoff",
  createdAt: "2026-12-12",
  usage: `import { AgentHandoff, type AgentHandoffData } from "@/components/ui/agent-handoff";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface PipelineResponse {
  stages: { key: string; worker: string; state: "queued" | "running" | "finished"; role: string }[];
  transfers: { key: string; source: string; target: string; artifacts: { key: string; title: string; dropped?: boolean }[] }[];
}

const STATUS = { queued: "idle", running: "working", finished: "done" } as const;

const toHandoff = (res: PipelineResponse): AgentHandoffData => ({
  agents: res.stages.map((s) => ({ id: s.key, name: s.worker, status: STATUS[s.state], description: s.role })),
  handoffs: res.transfers.map((t) => ({
    id: t.key,
    from: t.source,
    to: t.target,
    items: t.artifacts.map((a) => ({ id: a.key, label: a.title, kind: "file", lost: a.dropped })),
  })),
});

export function PipelineHandoff({ response, isLoading, error, refetch }: {
  response?: PipelineResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentHandoff
      title="发布文章接力"
      data={response}
      adapter={toHandoff}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAssign={(agentId) => assignTask(agentId)}
      onRestore={(itemId) => restoreArtifact(itemId)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "文章发布流程",
      description:
        "从调研、撰稿到审校共两次交接。恢复丢失条目与给空闲代理分配任务只触发回调，示例在回调里更新自己的数据。",
      file: "agent-handoff/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动接力区域的加载骨架、空态与带重试的错误态，标题在各状态下保持可见。",
      file: "agent-handoff/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入流水线接口的原始响应，adapter 转换为 AgentHandoffData；同时演示 formatCost 与英文 labels。",
      file: "agent-handoff/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentHandoffData | TSource",
      defaultValue: "—",
      description:
        "接力数据：agents（按接力顺序排列的代理）与 handoffs（通过 from/to 关联代理的交接记录）；缺省或没有代理时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentHandoffData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentHandoffData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有代理为 success，否则为 empty。",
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
      defaultValue: '"代理接力"',
      description: "面板标题，同时作为区域的可访问名称。",
    },
    {
      name: "labels",
      type: "Partial<AgentHandoffLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（统计、状态徽章、分配、恢复、区块标题与状态文案等）。",
    },
    {
      name: "formatCost",
      type: "(cost: number) => string",
      defaultValue: "`$0.00`",
      description: "覆盖代理成本的格式化。",
    },
    {
      name: "formatDuration",
      type: "(seconds: number) => string",
      defaultValue: "`12.4s` / `2m 5s`",
      description: "覆盖代理耗时的格式化。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名。" },
    {
      name: "onAssign",
      type: "(agentId: string) => void",
      defaultValue: "—",
      description: "给空闲且无任务的代理分配任务时触发；未提供时不渲染分配按钮。",
    },
    {
      name: "onRestore",
      type: "(itemId: string) => void",
      defaultValue: "—",
      description: "恢复丢失条目时触发；未提供时不渲染恢复按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "根节点是以标题命名的 section（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报；代理与交接卡分别使用 article，交接明细由带 aria-expanded 的按钮折叠展开。",
    "丢失条目除删除线外归入红色「途中丢失」区块并附数量标注，恢复按钮带完整文案。",
    "开启减弱动态效果时，连线和箭头保持静态。交接记录中保留双方名称。",
    "窄容器下按交出方、交接记录、接收方的顺序阅读。",
  ],
};
