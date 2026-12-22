/**
 * 第 2 批：11 套 AI 对话与助手屏幕模板文档定义。
 */
import type { ComponentDoc } from "./registry.types";
import { createScreenDoc } from "./screen-doc-builder";

export const SCREEN_CHAT_DOCS: ComponentDoc[] = [
  createScreenDoc({
    slug: "assistant-home-screen",
    name: "AI Chat / Start",
    exportName: "AssistantHomeScreen",
    dataType: "AssistantHomeScreenData",
    description:
      "AI 助手起始页：欢迎问候、工具与模型切换提示词输入盒、已连接应用条与分类推荐卡片。",
    extraApi: [
      {
        name: "onSubmitPrompt",
        type: "(payload: AssistantHomeSubmitPayload) => void",
        defaultValue: "—",
        description: "提交提示词时触发。",
      },
      {
        name: "onToggleApp",
        type: "(appId: string, connected: boolean) => void",
        defaultValue: "—",
        description: "切换已连接应用状态时触发。",
      },
      {
        name: "onSelectSuggestion",
        type: "(id: string) => void",
        defaultValue: "—",
        description: "点击推荐提示词卡片时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "assistant-overview-screen",
    name: "AI Chat / Overview",
    exportName: "AssistantOverviewScreen",
    dataType: "AssistantOverviewScreenData",
    description:
      "AI 工作台概览页：顶部快速输入器配下方按日活跃图、最近对话、额度计量、生成文件与月度环比。",
    extraApi: [
      {
        name: "onQuickPrompt",
        type: "(prompt: string, modeId: string) => void",
        defaultValue: "—",
        description: "提交顶部快捷输入时触发。",
      },
      {
        name: "onOpenChat",
        type: "(chatId: string) => void",
        defaultValue: "—",
        description: "打开最近对话时触发。",
      },
      {
        name: "onOpenFile",
        type: "(fileId: string) => void",
        defaultValue: "—",
        description: "打开生成文件时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-chat-screen",
    name: "AI Chat / Agents",
    exportName: "AgentChatScreen",
    dataType: "AgentChatScreenData",
    description:
      "多智能体协同对话页：左侧编排对话流，右侧实时子智能体状态卡片与结构化任务简报表单。",
    extraApi: [
      {
        name: "onSendMessage",
        type: "(content: string) => void",
        defaultValue: "—",
        description: "发送编排消息时触发。",
      },
      {
        name: "onSelectAgent",
        type: "(agentId: string) => void",
        defaultValue: "—",
        description: "点击子智能体卡片时触发。",
      },
      {
        name: "onSubmitBrief",
        type: "(values: AgentBriefValues) => void",
        defaultValue: "—",
        description: "提交结构化任务简报时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-chat-rail-screen",
    name: "AI Chat / Double Sidebar",
    exportName: "AgentChatRailScreen",
    dataType: "AgentChatRailData",
    description:
      "双侧边栏 AI 助手页：最左图标导轨、次级项目与会话检索栏、联网引用对话流及右侧来源发现面板。",
    extraApi: [
      {
        name: "onSelectSession",
        type: "(sessionId: string) => void",
        defaultValue: "—",
        description: "切换会话条目时触发。",
      },
      {
        name: "onSendMessage",
        type: "(payload: AgentChatRailSendPayload) => void",
        defaultValue: "—",
        description: "发送对话消息时触发。",
      },
      {
        name: "onSelectSource",
        type: "(sourceId: string) => void",
        defaultValue: "—",
        description: "点击检索来源条目时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-chat-progress-screen",
    name: "AI Chat / Progress",
    exportName: "AgentChatProgressScreen",
    dataType: "AgentChatProgressData",
    description:
      "内嵌执行进度对话页：左侧对话流配右侧分步执行清单、产物输出预览以及文件/应用/检索/技能上下文标签。",
    extraApi: [
      {
        name: "onSendMessage",
        type: "(content: string) => void",
        defaultValue: "—",
        description: "发送新消息时触发。",
      },
      {
        name: "onSelectArtifact",
        type: "(artifactId: string) => void",
        defaultValue: "—",
        description: "选择产物进行预览时触发。",
      },
      {
        name: "onSelectContext",
        type: "(contextId: string) => void",
        defaultValue: "—",
        description: "点击上下文来源芯片时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-run-screen",
    name: "AI Chat / Run",
    exportName: "AgentRunScreen",
    dataType: "AgentRunData",
    description:
      "单次自主智能体运行页：实时步骤计划、可展开工具调用入出参、人工审批决策卡与可编辑草稿交付区。",
    extraApi: [
      {
        name: "onApprove",
        type: "(approvalId: string, note?: string) => void",
        defaultValue: "—",
        description: "批准人工审批请求时触发。",
      },
      {
        name: "onReject",
        type: "(approvalId: string, note?: string) => void",
        defaultValue: "—",
        description: "拒绝人工审批请求时触发。",
      },
      {
        name: "onAcceptDraft",
        type: "(draftContent: string) => void",
        defaultValue: "—",
        description: "采纳最终草稿时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "ai-chat-revenue-screen",
    name: "AI Chat / Revenue Analyst",
    exportName: "AiChatRevenueScreen",
    dataType: "AiChatRevenueScreenData",
    description:
      "图表作答营收分析对话页：KPI 卡片配可切换周度同比双折线图、大区拆分条与置信区间预测曲线。",
    extraApi: [
      {
        name: "onSendMessage",
        type: "(content: string) => void",
        defaultValue: "—",
        description: "发起营收分析追问时触发。",
      },
      {
        name: "onActiveViewChange",
        type: "(view: RevenueAnalysisView) => void",
        defaultValue: "—",
        description: "切换图表视角时触发。",
      },
      {
        name: "onTimeRangeChange",
        type: "(rangeId: string) => void",
        defaultValue: "—",
        description: "切换时间窗口时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "ai-chat-spend-screen",
    name: "AI Chat / Spend Planner",
    exportName: "AiChatSpendScreen",
    dataType: "AiChatSpendScreenData",
    description:
      "AI 成本分析与预算沙盘对话页：按供应商/模型拆分开销、周度趋势图与实时重算节省额的三杠杆优化模拟器。",
    extraApi: [
      {
        name: "onLeversChange",
        type: "(levers: SpendOptimizationLevers) => void",
        defaultValue: "—",
        description: "调整三杠杆优化参数时触发。",
      },
      {
        name: "onApplyPlan",
        type: "(payload: SpendAppliedPlanPayload) => void",
        defaultValue: "—",
        description: "应用优化预算方案时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "ai-chat-agents-screen",
    name: "AI Chat / Agent Run",
    exportName: "AiChatAgentsScreen",
    dataType: "AiChatAgentsScreenData",
    description:
      "窄对话栏配多智能体点阵进度看板：实时呈现各智能体步骤点阵，阻塞节点直接联动对话提问并回复解锁。",
    extraApi: [
      {
        name: "onResolveBlocker",
        type: "(payload: ResolveBlockerPayload) => void",
        defaultValue: "—",
        description: "回复并解除智能体阻塞时触发。",
      },
      {
        name: "onSelectAgent",
        type: "(agentId: string) => void",
        defaultValue: "—",
        description: "选中智能体行时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "ai-chat-workflow-screen",
    name: "AI Chat / Workflow Builder",
    exportName: "AiChatWorkflowScreen",
    dataType: "AiChatWorkflowData",
    description:
      "对话驱动自动化工作流画布页：样例数据逐行试跑验证、内联修复建议与生产数据启用前显式审批门禁。",
    extraApi: [
      {
        name: "onRunSampleTest",
        type: "() => void",
        defaultValue: "—",
        description: "使用样例数据执行试跑时触发。",
      },
      {
        name: "onApplyFix",
        type: "(fixId: string) => void",
        defaultValue: "—",
        description: "应用建议修复时触发。",
      },
      {
        name: "onApproveProduction",
        type: "() => void",
        defaultValue: "—",
        description: "全部样例通过后批准启用生产数据时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "ai-chat-connection-screen",
    name: "AI Chat / Fix Connection",
    exportName: "AiChatConnectionScreen",
    dataType: "AiChatConnectionData",
    description:
      "对话式连接诊断与修复页：分步排查链路故障、应用自动修复与单步重测，全项通过后解锁保存连接。",
    extraApi: [
      {
        name: "onRetestCheck",
        type: "(checkId: string) => void",
        defaultValue: "—",
        description: "重新执行单项检查时触发。",
      },
      {
        name: "onApplyRepair",
        type: "(repairId: string) => void",
        defaultValue: "—",
        description: "应用诊断修复方案时触发。",
      },
      {
        name: "onSaveConnection",
        type: "() => void",
        defaultValue: "—",
        description: "全部检查项通过后保存连接配置时触发。",
      },
    ],
  }),
];
