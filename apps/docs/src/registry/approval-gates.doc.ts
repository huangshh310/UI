import type { ComponentDoc } from "./registry.types";

export const APPROVAL_GATES_DOC: ComponentDoc = {
  slug: "approval-gates",
  name: "Approval Gates",
  category: "ai",
  registryName: "approval-gates",
  createdAt: "2026-12-13",
  description:
    "把智能体运行中的待审批请求叠成卡片堆。数据由使用者经 data 提供并可经 adapter 转换，决策通过 onDecide 回传，支持受控分页、已决定记录展开与加载 / 空 / 错误状态。",
  usage: `import { ApprovalGates, type ApprovalGate } from "@/components/ui/approval-gates";

interface ApprovalTicket {
  id: string;
  actor: string;
  kind: ApprovalGate["kind"];
  summary: string;
  reason: string;
  status: ApprovalGate["status"];
}

const toGates = (rows: ApprovalTicket[]): ApprovalGate[] =>
  rows.map((row) => ({
    id: row.id,
    agent: row.actor,
    kind: row.kind,
    action: row.summary,
    reason: row.reason,
    status: row.status,
  }));

export function RunApprovals({ tickets, isLoading, error, refetch, decide }: {
  tickets?: ApprovalTicket[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  decide: (id: string, decision: "approved" | "edited" | "rejected", value?: string) => void;
}) {
  return (
    <ApprovalGates
      title="发布审批"
      task="上线新价格页"
      live
      data={tickets}
      adapter={toGates}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onDecide={decide}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "上线新价格页",
      description: "三个待审批请求依次处理，批准后下一张卡片升起。已决定的请求可展开查看变更。",
      file: "approval-gates/basic.tsx",
    },
    {
      slug: "live",
      name: "批准后继续运行",
      description: "批准最后一个请求后，汇总栏显示运行中，不再有待审批卡片。",
      file: "approval-gates/live.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 展示加载骨架、空态与带重试的错误态，汇总栏标题框架保持可见。",
      file: "approval-gates/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有审批工单结构",
      description: "传入后端原始工单列表并经 adapter 转换，同时演示英文 labels 覆盖。",
      file: "approval-gates/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly ApprovalGate[] | TSource",
      defaultValue: "—",
      description:
        "审批列表数据；status 为 open 的组成卡片堆，其余进入已决定列表；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly ApprovalGate[]",
      defaultValue: "—",
      description: "将自有工单或接口结构转换为 ApprovalGate[]。",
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
      defaultValue: "labels.title",
      description: "汇总栏标题，在非成功态保持可见。",
    },
    {
      name: "task",
      type: "string",
      defaultValue: "—",
      description: "本次运行的目标，显示在标题右侧。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description: "运行仍在进行。没有待审批时汇总栏显示运行中。",
    },
    {
      name: "page",
      type: "number",
      defaultValue: "—",
      description: "受控的当前待审批卡片索引。",
    },
    {
      name: "defaultPage",
      type: "number",
      defaultValue: "0",
      description: "非受控的初始卡片索引。",
    },
    {
      name: "expandedIds",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已决定列表展开项 ID 列表。",
    },
    {
      name: "defaultExpandedIds",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控的初始已决定列表展开项 ID 列表。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "String",
      description: "覆盖汇总统计与分页数字格式化。",
    },
    {
      name: "labels",
      type: "Partial<ApprovalGatesLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖汇总栏、按钮、状态名、读屏播报与数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onPageChange",
      type: "(page: number) => void",
      defaultValue: "—",
      description: "切换待审批卡片索引时触发。",
    },
    {
      name: "onExpandedIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "展开或收起已决定项时触发。",
    },
    {
      name: "onDecide",
      type: "(id: string, decision: GateDecision, value?: string) => void",
      defaultValue: "—",
      description: "批准、编辑或拒绝请求时触发；未提供时不渲染操作按钮。",
    },
  ],
  accessibility: [
    "汇总栏使用带唯一名称的 section，加载态标记 aria-busy，错误态以 role=alert 播报并支持重试。",
    "决策通过礼貌级 live region 播报剩余数量；左右方向键切换待审批请求并聚焦新卡片的批准按钮。",
    "diff 行对读屏器朗读增删前缀，状态使用文字而不只依赖颜色。",
  ],
};
