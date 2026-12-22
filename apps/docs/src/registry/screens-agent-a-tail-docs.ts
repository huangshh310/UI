/**
 * 第 6 批（后 4 套）：智能体安全护栏、模型用量、负载热力与故障排查文档定义。
 */
import type { ComponentDoc } from "./registry.types";
import { createScreenDoc } from "./screen-doc-builder";

export const SCREEN_AGENT_A_TAIL_DOCS: ComponentDoc[] = [
  createScreenDoc({
    slug: "agent-guardrails-screen",
    name: "Agent / Guardrails",
    exportName: "AgentGuardrailsScreen",
    dataType: "AgentGuardrailsData",
    description:
      "安全护栏与实时拦截台：策略规则开关配合 1 分钟实时拦截泳道，右侧面板对人工复核事件执行放行或拦截。",
    extraApi: [
      {
        name: "onToggleRule",
        type: "(ruleId: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "开关单条护栏规则时触发。",
      },
      {
        name: "onApproveEvent",
        type: "(eventId: string, note?: string) => void",
        defaultValue: "—",
        description: "人工放行拦截事件时触发。",
      },
      {
        name: "onBlockEvent",
        type: "(eventId: string, note?: string) => void",
        defaultValue: "—",
        description: "人工确认阻断事件时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-analytics-screen",
    name: "Agent / Model Usage",
    exportName: "AgentAnalyticsScreen",
    dataType: "AgentAnalyticsScreenData",
    description:
      "智能体模型用量分析页：核心运行指标条、多模型 Token 趋势多折线图与可排序模型占比/费用明细表。",
    extraApi: [
      {
        name: "onSelectModel",
        type: "(modelId: string | null) => void",
        defaultValue: "—",
        description: "点击图例或明细行聚焦单个模型时触发。",
      },
      {
        name: "onPeriodChange",
        type: "(periodId: string) => void",
        defaultValue: "—",
        description: "切换统计周期时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-workload-screen",
    name: "Agent / Workload",
    exportName: "AgentWorkloadScreen",
    dataType: "AgentWorkloadScreenData",
    description:
      "智能体逐小时负载热力监测页：按小时映射配额占用与实时填充列，展示最忙时段、最长等待与各智能体配额调节。",
    extraApi: [
      {
        name: "onSelectSlot",
        type: "(selection: AgentWorkloadSlotSelection) => void",
        defaultValue: "—",
        description: "点击热力矩阵单元格查看时段明细时触发。",
      },
      {
        name: "onAdjustLimit",
        type: "(payload: AgentWorkloadLimitAdjustment) => void",
        defaultValue: "—",
        description: "调整智能体并发上限或暂停/恢复时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-investigation-screen",
    name: "Agent / Investigation",
    exportName: "AgentInvestigationScreen",
    dataType: "AgentInvestigationScreenData",
    description:
      "多智能体故障排查与根因分析页：分叉汇合拓扑展示并行排查路径，点击节点查看证据并审批最终修复方案。",
    extraApi: [
      {
        name: "onSelectStep",
        type: "(stepId: string) => void",
        defaultValue: "—",
        description: "点击排查分支节点展开证据详情时触发。",
      },
      {
        name: "onApproveFix",
        type: "(fixId: string, note?: string) => void",
        defaultValue: "—",
        description: "批准并执行根因修复方案时触发。",
      },
      {
        name: "onRejectFix",
        type: "(fixId: string, note?: string) => void",
        defaultValue: "—",
        description: "拒绝修复方案并退回补充排查时触发。",
      },
    ],
  }),
];
