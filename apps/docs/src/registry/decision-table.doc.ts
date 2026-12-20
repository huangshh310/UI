/**
 * DecisionTable 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const DECISION_TABLE_DOC: ComponentDoc = {
  slug: "decision-table",
  name: "Decision Table",
  description:
    "按 DMN 决策表逐行检查请求，高亮命中规则并给出输出；数据由使用者提供并可经 adapter 转换，支持逐项条件明细、历史请求回放与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "decision-table",
  usage: `import { DecisionTable, type DecisionTableData } from "@/components/ui/decision-table";

interface PolicyResponse {
  fields: { id: string; label: string; type: "number" | "string" }[];
  rules: { id: string; when: Record<string, string>; verdict: string }[];
  request: { id: string; name: string; values: Record<string, number | string> };
}

const toDecisionData = (res: PolicyResponse): DecisionTableData => ({
  inputs: res.fields,
  outputs: [{ id: "decision", label: "Decision" }],
  rules: res.rules.map((r) => ({ id: r.id, when: r.when, then: { decision: r.verdict } })),
  request: res.request,
});

export function RefundApproval({ response, isLoading, error, refetch }: {
  response?: PolicyResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <DecisionTable
      name="Refund approval"
      hitPolicy="F"
      data={response}
      adapter={toDecisionData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onDecide={(ruleIds) => recordAudit(ruleIds)}
      onPick={(requestId) => loadRequest(requestId)}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "退款审批与历史请求",
      description:
        "7 条 DMN 规则按 F 策略逐行检查。点击规则行打开明细卡片，查看每项条件的请求值、真/假/未知结果与备注；点击 Recent 人脸可在四位客户的请求间切换，分别命中不同规则。",
      file: "decision-table/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动决策表数据区的加载骨架、空态与错误重试视图；头部策略标识与标题在各状态下保持可见。",
      file: "decision-table/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有规则引擎响应",
      description:
        "data 传入原始策略接口结构并通过 adapter 转换为 DecisionTableData，同时演示 formatValue 与中文 labels 覆盖。",
      file: "decision-table/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "DecisionTableData | TSource",
      defaultValue: "—",
      description:
        "决策表数据（inputs、outputs、rules、request、history 等）；缺省或无规则时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => DecisionTableData",
      defaultValue: "—",
      description: "把自有接口数据转换为 DecisionTableData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据及规则数量推导。",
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
      name: "name",
      type: "string",
      defaultValue: "labels.title",
      description: "决策名称，显示在卡片头部，并作为表格与根节点的可访问名称。",
    },
    {
      name: "hitPolicy",
      type: '"U" | "F" | "P" | "A" | "C"',
      defaultValue: '"F"',
      description: "覆盖数据中的 DMN 命中策略（Unique / First / Priority / Any / Collect）。",
    },
    {
      name: "agent",
      type: "DecisionAgent",
      defaultValue: "—",
      description: "执行决策的智能体，其 3×3 像素标记在检查期间闪烁。",
    },
    {
      name: "version",
      type: "string",
      defaultValue: "—",
      description: '名称旁的版本标签，例如 "v3"。',
    },
    {
      name: "openRule",
      type: "number | null",
      defaultValue: "—",
      description: "受控打开的规则明细索引；null 表示关闭。",
    },
    {
      name: "defaultOpenRule",
      type: "number | null",
      defaultValue: "null",
      description: "非受控初始打开的规则明细索引。",
    },
    {
      name: "pace",
      type: "number",
      defaultValue: "420",
      description: "检查每条规则的毫秒数；0 或开启减少动态效果时立即展示最终结果。",
    },
    {
      name: "formatValue",
      type: "(value: DecisionValue, input: DecisionInput) => string",
      defaultValue: "String(value)",
      description: "当输入列未提供独立 format 时用于格式化请求值。",
    },
    {
      name: "labels",
      type: "Partial<DecisionTableLabels>",
      defaultValue: "默认文案",
      description: "覆盖全部内部文案、读屏标签与数据状态文案。",
    },
    {
      name: "onOpenRuleChange",
      type: "(index: number | null) => void",
      defaultValue: "—",
      description: "打开或关闭规则明细卡片时触发。",
    },
    {
      name: "onPick",
      type: "(requestId: string) => void",
      defaultValue: "—",
      description: "点击页脚历史头像时回传请求 id；未提供时头像为静态展示。",
    },
    {
      name: "onDecide",
      type: "(ruleIds: string[]) => void",
      defaultValue: "—",
      description: "一次检查结束时调用，返回命中的规则 id 列表；无命中时为空数组。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态重试按钮回调。",
    },
  ],
  accessibility: [
    "规则区域使用 table、row、columnheader、cell 语义；每行播报规则编号与命中状态，已检查单元格通过可读标签给出真/假/未知结果。",
    "键盘在规则间只保留一个 Tab 停靠点：↑/↓ 移动，Home/End 跳到首尾，Enter 或 Space 打开/关闭明细卡片，Esc 关闭。",
    "页脚使用 aria-live=polite 的 output 区域播报检查进度与命中规则；加载态标注 aria-busy，错误态以 role=alert 播报。",
  ],
};
