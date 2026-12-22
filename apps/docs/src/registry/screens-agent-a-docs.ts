/**
 * 第 6 批：前 12 套智能体运维与可观测性屏幕模板文档定义。
 */
import type { ComponentDoc } from "./registry.types";
import { createScreenDoc } from "./screen-doc-builder";
import { SCREEN_AGENT_A_TAIL_DOCS } from "./screens-agent-a-tail-docs";

export const SCREEN_AGENT_A_DOCS: ComponentDoc[] = [
  createScreenDoc({
    slug: "agent-orchestration-screen",
    name: "Agent / Orchestration",
    exportName: "AgentOrchestrationScreen",
    dataType: "AgentOrchestrationData",
    description:
      "多智能体树状编排画布：动态展示任务流向各运行中智能体，底部同步调用轨迹，右侧检查子任务、上下文与成本。",
    extraApi: [
      {
        name: "onSelectAgent",
        type: "(agentId: string) => void",
        defaultValue: "—",
        description: "点击画布节点打开智能体检查器时触发。",
      },
      {
        name: "onSelectTrace",
        type: "(traceId: string) => void",
        defaultValue: "—",
        description: "选中底部调用轨迹时触发。",
      },
      {
        name: "onToggleRun",
        type: "(nextState: AgentOrchestrationRunState) => void",
        defaultValue: "—",
        description: "暂停或恢复编排运行时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-thread-screen",
    name: "Agent / Thread",
    exportName: "AgentThreadScreen",
    dataType: "AgentThreadData",
    description:
      "单线程编排对话页：穿插任务进度卡与决策卡、并行工具折叠成行，支持断线后后台续跑与重连恢复。",
    extraApi: [
      {
        name: "onResolveDecision",
        type: "(entryId: string, optionId: string) => void",
        defaultValue: "—",
        description: "在决策卡中选定方案时触发。",
      },
      {
        name: "onReconnect",
        type: "() => void",
        defaultValue: "—",
        description: "点击断线重连按钮时触发。",
      },
      {
        name: "onSendMessage",
        type: "(content: string) => void",
        defaultValue: "—",
        description: "向编排器发送追问时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-tool-calls-screen",
    name: "Agent / Tool Calls",
    exportName: "AgentToolCallsScreen",
    dataType: "AgentToolCallsData",
    description:
      "单智能体工具调用组织图：标识实时调用工具、解决故障与暂停/连接开关，下方可展开每条调用的入出参。",
    extraApi: [
      {
        name: "onToggleTool",
        type: "(toolId: string, nextStatus: AgentToolNodeStatus) => void",
        defaultValue: "—",
        description: "暂停或恢复连接工具时触发。",
      },
      {
        name: "onResolveFailure",
        type: "(toolId: string) => void",
        defaultValue: "—",
        description: "点击故障工具一键排查修复时触发。",
      },
      {
        name: "onSelectCall",
        type: "(callId: string) => void",
        defaultValue: "—",
        description: "选中调用日志行展开详情时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-inbox-screen",
    name: "Agent / Inbox",
    exportName: "AgentInboxScreen",
    dataType: "AgentInboxScreenData",
    description:
      "单题逐项决策收件箱：一次聚焦一个待决策问题（单选、方案对比、审批），支持快捷键提交并顺滑切入下一题。",
    extraApi: [
      {
        name: "onSubmitDecision",
        type: "(payload: AgentInboxDecisionSubmission) => void",
        defaultValue: "—",
        description: "提交当前决策并推进下一题时触发。",
      },
      {
        name: "onSkipItem",
        type: "(itemId: string) => void",
        defaultValue: "—",
        description: "跳过当前待决策项时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agents-roadmap-screen",
    name: "Agent / Roadmap",
    exportName: "AgentsRoadmapScreen",
    dataType: "AgentsRoadmapScreenData",
    description:
      "多智能体逐日路线图：按周日展示各任务落地节点、延期与阻塞依赖，支持按状态与智能体筛选及详情查看。",
    extraApi: [
      {
        name: "onSelectTask",
        type: "(taskId: string) => void",
        defaultValue: "—",
        description: "点击路线图任务条查看详情时触发。",
      },
      {
        name: "onUnblockTask",
        type: "(taskId: string) => void",
        defaultValue: "—",
        description: "处理阻塞或审批任务时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-executions-screen",
    name: "Agent / Executions",
    exportName: "AgentExecutionsScreen",
    dataType: "AgentExecutionsScreenData",
    description:
      "多智能体共享时间轴瀑布流运行台：统一时间轴展示各运行阶段与耗时，右侧面板直接批准、重试或追踪运行。",
    extraApi: [
      {
        name: "onApproveRun",
        type: "(runId: string) => void",
        defaultValue: "—",
        description: "在侧栏批准待确认运行时触发。",
      },
      {
        name: "onRetryRun",
        type: "(runId: string) => void",
        defaultValue: "—",
        description: "重试失败运行时触发。",
      },
      {
        name: "onFollowRun",
        type: "(runId: string, following: boolean) => void",
        defaultValue: "—",
        description: "切换关注追踪状态时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-inbox-board-screen",
    name: "Agent / Inbox Board",
    exportName: "AgentInboxBoardScreen",
    dataType: "AgentInboxBoardData",
    description:
      "后台智能体任务三列看板：需要你处理、运行中与已完成三列排布，右侧滑出审阅面板执行批准、重试与打开产物。",
    extraApi: [
      {
        name: "onApproveTask",
        type: "(taskId: string) => void",
        defaultValue: "—",
        description: "批准任务交付时触发。",
      },
      {
        name: "onRetryTask",
        type: "(taskId: string) => void",
        defaultValue: "—",
        description: "重试任务时触发。",
      },
      {
        name: "onOpenTask",
        type: "(taskId: string) => void",
        defaultValue: "—",
        description: "打开任务关联产物时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-step-inspector-screen",
    name: "Agent / Step Inspector",
    exportName: "AgentStepInspectorScreen",
    dataType: "AgentStepInspectorData",
    description:
      "智能体单步深度检查器：三段式展示输入、逐条处理明细与输出，对异常条目提供追问原因与单条重跑修复。",
    extraApi: [
      {
        name: "onAskWhy",
        type: "(itemId: string) => void",
        defaultValue: "—",
        description: "展开或追问异常条目根因时触发。",
      },
      {
        name: "onRerunItem",
        type: "(itemId: string) => void",
        defaultValue: "—",
        description: "针对单条异常数据触发重跑修复时触发。",
      },
    ],
  }),
  ...SCREEN_AGENT_A_TAIL_DOCS,
];
