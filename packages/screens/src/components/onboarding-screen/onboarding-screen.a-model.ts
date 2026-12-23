import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  OnboardingAgentDraft,
  OnboardingAgentRoleOption,
  OnboardingChecklistItem,
  OnboardingScreenBaseProps,
  OnboardingScreenData,
  OnboardingScreenLabels,
  OnboardingStepId,
  OnboardingStepItem,
  OnboardingTeamSizeOption,
  OnboardingToolItem,
  OnboardingWorkspaceDraft,
} from "./onboarding-screen.types.js";

export const ONBOARDING_STEP_ORDER: readonly OnboardingStepId[] = [
  "workspace",
  "tools",
  "members",
  "agent",
];

export const DEFAULT_ONBOARDING_TEAM_SIZES: readonly OnboardingTeamSizeOption[] = [
  { id: "1-10", label: "1–10 人", hint: "精简初创团队" },
  { id: "11-50", label: "11–50 人", hint: "成长型研发与运营团队" },
  { id: "51-200", label: "51–200 人", hint: "多部门协同组织" },
  { id: "200+", label: "200 人以上", hint: "大型企业与集团" },
];

export const DEFAULT_ONBOARDING_MEMBER_ROLES: readonly string[] = ["管理员", "成员", "只读访客"];

export const DEFAULT_ONBOARDING_AGENT_ROLES: readonly OnboardingAgentRoleOption[] = [
  { id: "support", label: "客户支持专员", description: "依据知识库解答产品咨询与工单分流" },
  { id: "research", label: "调研分析助手", description: "汇总内部文档、会议纪要与竞品动态" },
  { id: "ops", label: "流程自动化助手", description: "连接业务工具并执行日常审批与巡检" },
];

export const DEFAULT_ONBOARDING_LABELS: OnboardingScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "初始化 AI 工作区",
  stepsNavLabel: "新手引导步骤导航",
  checklistHeading: "新手引导检查清单",
  checklistProgress: (completed, total) => `已完成 ${completed} / ${total}`,
  stepCounter: (current, total) => `第 ${current} / ${total} 步`,
  stepWorkspaceTitle: "工作区基础配置",
  stepToolsTitle: "连接工作工具",
  stepMembersTitle: "邀请团队成员",
  stepAgentTitle: "创建首位智能体",
  workspaceHeading: "配置工作区基本信息",
  workspaceDescription: "设置工作区名称与团队规模，系统将据此预置权限模板与协作空间。",
  workspaceNameLabel: "工作区名称",
  workspaceNamePlaceholder: "输入企业或团队工作区名称",
  workspaceDomainLabel: "工作区标识域（选填）",
  workspaceDomainPlaceholder: "例如：team-core",
  teamSizeLabel: "团队规模",
  workspaceNameError: "请输入工作区名称后再保存。",
  saveWorkspaceAction: "保存并继续",
  toolsHeading: "连接常用协作与数据工具",
  toolsDescription: "开启需要同步的工具开关，智能体将在授权范围内读取上下文并触发动作。",
  toolsEnabledSummary: (enabled, total) => `已开启 ${enabled} / ${total} 项`,
  toolRecommendedBadge: "推荐",
  toolEnabledLabel: "已开启",
  toolDisabledLabel: "未开启",
  membersHeading: "邀请协作伙伴加入工作区",
  membersDescription: "输入同事邮箱并分配角色，发送后受邀成员即可共享知识库与智能体。",
  memberEmailLabel: "成员邮箱",
  memberEmailPlaceholder: "name@company.example",
  memberRoleLabel: "分配角色",
  inviteMemberAction: "发送邀请",
  memberEmailError: "请输入格式正确的邮箱地址。",
  memberDuplicateError: "该邮箱已在邀请列表中。",
  memberPendingBadge: "待发送",
  memberSentBadge: "已发送",
  membersEmptyHint: "尚未邀请成员，可先添加核心协作者或直接进入下一步。",
  removeMemberLabel: (email) => `移除成员 ${email}`,
  agentHeading: "创建工作区的首位智能体",
  agentDescription: "指定智能体名称与核心职责，完成引导后即可立即发起首次对话。",
  agentNameLabel: "智能体名称",
  agentNamePlaceholder: "例如：售前支持助手",
  agentRoleLabel: "核心职责",
  agentInstructionsLabel: "补充执行规范（选填）",
  agentInstructionsPlaceholder: "描述回复风格、优先参考的资料范围或交接条件",
  agentNameError: "请填写智能体名称后再创建。",
  createAgentAction: "确认创建智能体",
  agentCreatedBadge: "已就绪",
  prevStepAction: "上一步",
  nextStepAction: "下一步",
  skipStepAction: "跳过此步",
  finishOnboardingAction: "进入工作台",
};

export const isOnboardingDataEmpty = (data?: OnboardingScreenData): boolean => {
  if (!data) return true;
  const fields = [data.title, data.workspace, data.agent];
  const lists = [data.steps, data.tools, data.members];
  return fields.every((item) => !item) && lists.every((list) => !list || list.length === 0);
};

export const formatOnboardingNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const isValidOnboardingEmail = (raw: string): boolean => {
  const email = raw.trim();
  if (email.length < 5 || email.length > 254 || /\s/.test(email)) return false;
  const atIndex = email.indexOf("@");
  if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) return false;
  const domain = email.slice(atIndex + 1);
  const dotIndex = domain.indexOf(".");
  return dotIndex > 0 && dotIndex < domain.length - 1 && !domain.includes("..");
};

export const getOnboardingToolMonogram = (tool: OnboardingToolItem): string => {
  if (tool.monogram) return tool.monogram.slice(0, 2).toUpperCase();
  const trimmed = tool.name.trim();
  return trimmed ? trimmed.slice(0, 2).toUpperCase() : "TL";
};

const getDefaultStepTitle = (id: OnboardingStepId, labels: OnboardingScreenLabels): string => {
  if (id === "workspace") return labels.stepWorkspaceTitle;
  if (id === "tools") return labels.stepToolsTitle;
  if (id === "members") return labels.stepMembersTitle;
  return labels.stepAgentTitle;
};

export const resolveOnboardingSteps = (
  provided: readonly OnboardingStepItem[] | undefined,
  labels: OnboardingScreenLabels,
): readonly OnboardingStepItem[] => {
  const byId = new Map<OnboardingStepId, OnboardingStepItem>();
  for (const item of provided ?? []) byId.set(item.id, item);
  return ONBOARDING_STEP_ORDER.map((id) => {
    const found = byId.get(id);
    return found ?? { id, title: getDefaultStepTitle(id, labels) };
  });
};

export const resolveOnboardingChecklist = (
  provided: readonly OnboardingChecklistItem[] | undefined,
  steps: readonly OnboardingStepItem[],
): readonly OnboardingChecklistItem[] => {
  if (provided && provided.length > 0) return provided;
  return steps.map((step) => ({
    id: `check-${step.id}`,
    stepId: step.id,
    label: step.title,
    completed: step.completed,
  }));
};

export const buildInitialCompletedSteps = (
  data: OnboardingScreenData,
  defaultCompleted?: readonly OnboardingStepId[],
): OnboardingStepId[] => {
  const set = new Set<OnboardingStepId>(defaultCompleted ?? []);
  for (const step of data.steps ?? []) {
    if (step.completed) set.add(step.id);
  }
  for (const item of data.checklist ?? []) {
    if (item.completed) set.add(item.stepId);
  }
  return [...set];
};

export const resolveOnboardingTeamSizes = (
  data: OnboardingScreenData,
): readonly OnboardingTeamSizeOption[] =>
  data.teamSizes && data.teamSizes.length > 0 ? data.teamSizes : DEFAULT_ONBOARDING_TEAM_SIZES;

export const resolveOnboardingAgentRoles = (
  data: OnboardingScreenData,
): readonly OnboardingAgentRoleOption[] =>
  data.agentRoles && data.agentRoles.length > 0 ? data.agentRoles : DEFAULT_ONBOARDING_AGENT_ROLES;

export const buildInitialWorkspaceDraft = (
  data: OnboardingScreenData,
): OnboardingWorkspaceDraft => {
  const fallbackSize = resolveOnboardingTeamSizes(data)[0]?.id ?? "1-10";
  const ws = data.workspace;
  return {
    name: ws?.name ?? "",
    teamSize: ws?.teamSize ?? fallbackSize,
    domain: ws?.domain ?? "",
  };
};

export const buildInitialAgentDraft = (data: OnboardingScreenData): OnboardingAgentDraft => {
  const fallbackRole = resolveOnboardingAgentRoles(data)[0]?.label ?? "";
  const ag = data.agent;
  return {
    name: ag?.name ?? "",
    role: ag?.role ?? fallbackRole,
    instructions: ag?.instructions ?? "",
  };
};

export const useOnboardingControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripOnboardingProps = (
  props: OnboardingScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    activeStep: _as,
    defaultActiveStep: _das,
    onStepChange: _osc,
    completedSteps: _cs,
    defaultCompletedSteps: _dcs,
    onSaveWorkspace: _osw,
    onToggleTool: _ott,
    onInviteMember: _oim,
    onRemoveMember: _orm,
    onCreateAgent: _oca,
    onFinishOnboarding: _ofo,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
