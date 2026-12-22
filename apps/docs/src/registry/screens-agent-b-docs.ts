/**
 * 第 7 批：后 12 套智能体运维与可观测性屏幕模板文档定义。
 */
import type { ComponentDoc } from "./registry.types";
import { createScreenDoc } from "./screen-doc-builder";

export const SCREEN_AGENT_B_DOCS: ComponentDoc[] = [
  createScreenDoc({
    slug: "agent-releases-screen",
    name: "Agent / Releases",
    exportName: "AgentReleasesScreen",
    dataType: "AgentReleasesData",
    description:
      "智能体灰度发布与版本对比工作台：分阶段发布进度、新旧版本指标并排对照、发布门禁检查与行级 Prompt Diff。",
    extraApi: [
      {
        name: "onPromoteRelease",
        type: "(releaseId: string) => void",
        defaultValue: "—",
        description: "门禁通过后推进下一灰度阶段时触发。",
      },
      {
        name: "onRollbackRelease",
        type: "(releaseId: string) => void",
        defaultValue: "—",
        description: "回滚至上一稳定版本时触发。",
      },
      {
        name: "onReviewGate",
        type: "(gateId: string, action: AgentReleaseGateAction) => void",
        defaultValue: "—",
        description: "覆写放行或复检质量门禁时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-handoffs-screen",
    name: "Agent Run / Handoffs",
    exportName: "AgentHandoffsScreen",
    dataType: "AgentHandoffsData",
    description:
      "单次运行泳道交接视图：按人工、智能体与工具划分水平泳道，展示每次控制权交接与页内直接审批操作。",
    extraApi: [
      {
        name: "onSelectHandoff",
        type: "(handoffId: string) => void",
        defaultValue: "—",
        description: "点击交接节点查看上下文载荷时触发。",
      },
      {
        name: "onApproveHandoff",
        type: "(handoffId: string, note?: string) => void",
        defaultValue: "—",
        description: "页内批准交接继续执行时触发。",
      },
      {
        name: "onRejectHandoff",
        type: "(handoffId: string, note?: string) => void",
        defaultValue: "—",
        description: "退回交接并要求修改时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agents-directory-screen",
    name: "Agent / Agents",
    exportName: "AgentsDirectoryScreen",
    dataType: "AgentsDirectoryData",
    description:
      "智能体团队目录页：卡片内置确定性像素徽标、职责与状态，支持抽屉查看运行记录与输入名称实时绘制新徽标。",
    extraApi: [
      {
        name: "onSelectAgent",
        type: "(agentId: string) => void",
        defaultValue: "—",
        description: "点击智能体卡片展开详情抽屉时触发。",
      },
      {
        name: "onCreateAgent",
        type: "(payload: AgentDirectoryCreatePayload) => void",
        defaultValue: "—",
        description: "提交新建智能体表单时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-hq-screen",
    name: "Agent / HQ",
    exportName: "AgentHqScreen",
    dataType: "AgentHqScreenData",
    description:
      "全局智能体指挥中心实时看板：悬停智能体跨列追踪关联项目与交付物，右侧抽屉查看日志并直接签批交付。",
    extraApi: [
      {
        name: "onSelectAgent",
        type: "(agentId: string) => void",
        defaultValue: "—",
        description: "点击智能体卡片展开详情抽屉时触发。",
      },
      {
        name: "onSignOff",
        type: "(deliverableId: string) => void",
        defaultValue: "—",
        description: "签批待确认交付物时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-run-detail-screen",
    name: "Agent / Run Detail",
    exportName: "AgentRunDetailScreen",
    dataType: "AgentRunDetailData",
    description:
      "单次运行步进时间轴详情页：同轴展示推理、工具调用、子智能体与失败区间，并查看每步完整入出参载荷。",
    extraApi: [
      {
        name: "onSelectSpan",
        type: "(spanId: string) => void",
        defaultValue: "—",
        description: "点击时间轴步骤横条查看入出参时触发。",
      },
      {
        name: "onRetrySpan",
        type: "(spanId: string) => void",
        defaultValue: "—",
        description: "重试单步失败节点时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-tasks-screen",
    name: "Agent / Tasks",
    exportName: "AgentTasksScreen",
    dataType: "AgentTasksScreenData",
    description:
      "以任务为中心的沉静任务清单：按项目分组展示进度环与自然语言进展描述，点击查看阶段过程与已生成产物。",
    extraApi: [
      {
        name: "onSelectTask",
        type: "(taskId: string) => void",
        defaultValue: "—",
        description: "点击任务行打开过程抽屉时触发。",
      },
      {
        name: "onOpenArtifact",
        type: "(artifactId: string) => void",
        defaultValue: "—",
        description: "打开任务关联产物时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-memory-screen",
    name: "Agent / Memory",
    exportName: "AgentMemoryScreen",
    dataType: "AgentMemoryScreenData",
    description:
      "智能体记忆管理工作台：上方审阅待确认新记忆，下方按适用范围分组呈现已生效记忆来源与最近命中记录。",
    extraApi: [
      {
        name: "onApproveMemory",
        type: "(memoryId: string) => void",
        defaultValue: "—",
        description: "确认保留智能体归纳的新记忆时触发。",
      },
      {
        name: "onDismissMemory",
        type: "(memoryId: string) => void",
        defaultValue: "—",
        description: "丢弃待确认记忆时触发。",
      },
      {
        name: "onAddMemory",
        type: "(draft: AgentMemoryDraft) => void",
        defaultValue: "—",
        description: "手动新增记忆条目时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-permissions-screen",
    name: "Agent / Permissions",
    exportName: "AgentPermissionsScreen",
    dataType: "AgentPermissionsScreenData",
    description:
      "智能体自主权限配置页：三档自然语言自主级别、已接入应用、始终询问安全红线与逐应用细粒度动作矩阵。",
    extraApi: [
      {
        name: "onChangeAutonomy",
        type: "(level: AgentAutonomyLevel) => void",
        defaultValue: "—",
        description: "切换自主托管级别时触发。",
      },
      {
        name: "onToggleRedLine",
        type: "(ruleId: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "开关强制询问安全红线时触发。",
      },
      {
        name: "onChangeAppAction",
        type: "(appId: string, actionId: string, policy: AgentActionPolicy) => void",
        defaultValue: "—",
        description: "变更单应用动作策略时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-usage-screen",
    name: "Agent / Usage",
    exportName: "AgentUsageScreen",
    dataType: "AgentUsageScreenData",
    description:
      "智能体费用与预算监测页：按日累计消费对比月度预算线、自然语言月末落点预测以及按项目/模型分摊明细。",
    extraApi: [
      {
        name: "onUpdateBudget",
        type: "(nextLimit: number) => void",
        defaultValue: "—",
        description: "调整月度预算上限时触发。",
      },
      {
        name: "onTabChange",
        type: "(tab: AgentUsageBreakdownTab) => void",
        defaultValue: "—",
        description: "切换按项目或按模型分摊视图时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-activity-screen",
    name: "Agent / Activity",
    exportName: "AgentActivityScreen",
    dataType: "AgentActivityScreenData",
    description:
      "智能体行为审计时间流：按日分组以自然语言呈现每步执行与批准人，对可回滚窗口内的操作提供一键撤销。",
    extraApi: [
      {
        name: "onUndoActivity",
        type: "(entryId: string) => void",
        defaultValue: "—",
        description: "撤销可回滚窗口内的单条操作时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-schedules-screen",
    name: "Agent / Schedules",
    exportName: "AgentSchedulesScreen",
    dataType: "AgentSchedulesScreenData",
    description:
      "定时周期智能体调度台：一体化当前小时实时运行轴配周期任务列表，支持执行节奏查看、启停开关与立即触发。",
    extraApi: [
      {
        name: "onToggleSchedule",
        type: "(scheduleId: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "启用或暂停周期调度任务时触发。",
      },
      {
        name: "onRunNow",
        type: "(scheduleId: string) => void",
        defaultValue: "—",
        description: "手动立即执行一次调度任务时触发。",
      },
      {
        name: "onCreateSchedule",
        type: "(draft: AgentScheduleDraft) => void",
        defaultValue: "—",
        description: "新建定时周期任务时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "agent-skills-screen",
    name: "Agent / Skills",
    exportName: "AgentSkillsScreen",
    dataType: "AgentSkillsScreenData",
    description:
      "智能体技能库与发现页：已安装技能启停管理、可发现技能安装及侧栏查看触发条件、所需权限与近期运行记录。",
    extraApi: [
      {
        name: "onToggleSkill",
        type: "(skillId: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "启用或禁用已安装技能时触发。",
      },
      {
        name: "onInstallSkill",
        type: "(skillId: string) => void",
        defaultValue: "—",
        description: "安装新发现技能时触发。",
      },
      {
        name: "onSelectSkill",
        type: "(skillId: string) => void",
        defaultValue: "—",
        description: "点击技能卡片查看触发条件与权限时触发。",
      },
    ],
  }),
];
