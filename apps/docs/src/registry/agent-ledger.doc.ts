import type { ComponentDoc } from "./registry.types";

export const AGENT_LEDGER_DOC: ComponentDoc = {
  slug: "agent-ledger",
  name: "Agent Ledger",
  category: "ai",
  registryName: "agent-ledger",
  description:
    "智能体在代码、支付和文档等系统中留下的变更账簿。通过 data 与 adapter 接入外部审计流，支持加载/空/错误态，提供受控撤销与重做及依赖级联高亮。",
  createdAt: "2026-12-13",
  usage: `import { AgentLedger, type AgentLedgerData } from "@/components/ui/agent-ledger";

interface AuditResponse {
  records: { id: string; op: string; target?: string; system: string; at: number; reversible?: boolean }[];
}

const toLedgerData = (res: AuditResponse): AgentLedgerData =>
  res.records.map((row) => ({
    id: row.id,
    action: row.op,
    target: row.target,
    system: row.system,
    at: row.at,
    reversible: row.reversible,
  }));

export function AuditLedger({ response, isLoading, error, refetch }: {
  response?: AuditResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentLedger
      title="变更账簿"
      agent="发布助手"
      data={response}
      adapter={toLedgerData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onUndo={(ids) => revertMutations(ids)}
      onRedo={(ids) => reapplyMutations(ids)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "定价发布账簿",
      description:
        "发布助手在七个系统中留下的变更。悬停或聚焦撤销按钮可预览级联范围，撤销后依赖变更划线置灰，不可逆条目显示不可撤销。",
      file: "agent-ledger/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与错误态，顶部标题与智能体名称保持可见。",
      file: "agent-ledger/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有审计接口",
      description:
        "data 接收审计接口原始响应并经 adapter 转换，演示受控 undone、formatDate 与 labels 覆盖。",
      file: "agent-ledger/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentLedgerData | TSource",
      defaultValue: "—",
      description: "变更记录列表或原始数据源；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentLedgerData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AgentLedgerData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空推导。",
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
      defaultValue: '"变更账簿"',
      description: "账簿标题，在非成功态保持可见。",
    },
    {
      name: "agent",
      type: "ReactNode",
      defaultValue: "—",
      description: "执行变更的智能体名称。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "系统时间",
      description: "相对时间的参照毫秒时间戳；省略时每秒刷新。",
    },
    {
      name: "undone",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已撤销条目 id 列表。",
    },
    {
      name: "defaultUndone",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控的初始已撤销条目 id 列表。",
    },
    {
      name: "pointAt",
      type: "string | null",
      defaultValue: "—",
      description: "受控的外部高亮条目 id，用于预览级联影响范围。",
    },
    {
      name: "defaultPointAt",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始高亮条目 id。",
    },
    {
      name: "formatDate",
      type: "(at: number, now: number) => string",
      defaultValue: "相对时间",
      description: "覆盖条目的时间格式化逻辑。",
    },
    {
      name: "labels",
      type: "Partial<AgentLedgerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、计数、撤销/重做按钮、级联徽标与相对时间文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onUndoneChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "已撤销集合变化时返回完整的最新已撤销 id 列表。",
    },
    {
      name: "onUndo",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "撤销时回传该条目及其可逆依赖的全部 id；未提供撤销相关回调时不渲染撤销按钮。",
    },
    {
      name: "onRedo",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "重做时回传恢复的全部 id；未提供重做相关回调时不渲染重做按钮。",
    },
    {
      name: "onPointAtChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "高亮条目变化时触发。",
    },
  ],
  accessibility: [
    "账簿是按时间倒序排列的有序列表，撤销与重做按钮的读屏名称包含变更内容与级联数量。",
    "Tab 依次访问各行的撤销或重做按钮，聚焦时预览级联范围；加载态标记 aria-busy，错误态以 role=alert 播报。",
  ],
};
