// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Compass,
  Mail,
  Plug,
  Send,
  Trash2,
  Users,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const onboardingRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const onboardingHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const onboardingScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const onboardingStepNavVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 rounded-lg border-0 px-2.5 py-2 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      state: {
        active:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]",
        completed: "bg-transparent text-foreground hover:bg-secondary/50",
        pending: "bg-transparent text-muted-foreground hover:bg-secondary/45 hover:text-foreground",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const onboardingStepBadgeVariants = cva(
  "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-nums",
  {
    variants: {
      state: {
        active: "bg-primary text-primary-foreground",
        completed: "bg-success/12 text-success",
        pending: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const onboardingOptionCardVariants = cva(
  "box-border flex cursor-pointer appearance-none flex-col items-start gap-1 rounded-xl border-0 px-3.5 py-3 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-signal/80",
        false: "bg-secondary/35 text-foreground hover:bg-secondary/60",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const onboardingSwitchVariants = cva(
  "box-border inline-flex h-5 w-9 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "justify-end bg-primary",
        false: "justify-start bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const onboardingInputClass =
  "box-border h-9 w-full min-w-0 rounded-lg border-0 bg-card px-3 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)] motion-reduce:transition-none";

export const onboardingTextareaClass =
  "box-border w-full min-w-0 resize-y rounded-lg border-0 bg-card px-3 py-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)] motion-reduce:transition-none";

export const onboardingPrimaryBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingSecondaryBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingGhostBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-transparent px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type OnboardingStepId = "workspace" | "tools" | "members" | "agent";

export interface OnboardingStepItem {
  id: OnboardingStepId;
  title: string;
  description?: string;
  completed?: boolean;
}

export interface OnboardingChecklistItem {
  id: string;
  stepId: OnboardingStepId;
  label: string;
  completed?: boolean;
}

export interface OnboardingTeamSizeOption {
  id: string;
  label: string;
  hint?: string;
}

export interface OnboardingWorkspaceDraft {
  name: string;
  teamSize: string;
  domain?: string;
}

export interface OnboardingToolItem {
  id: string;
  name: string;
  category?: string;
  description: string;
  monogram?: string;
  enabled: boolean;
  recommended?: boolean;
}

export interface OnboardingInvitedMember {
  id: string;
  email: string;
  role: string;
  status?: "pending" | "sent";
}

export interface OnboardingAgentRoleOption {
  id: string;
  label: string;
  description?: string;
}

export interface OnboardingAgentDraft {
  name: string;
  role: string;
  instructions?: string;
}

export interface OnboardingCompletionSummary {
  workspace: OnboardingWorkspaceDraft;
  enabledToolIds: string[];
  invitedMembers: OnboardingInvitedMember[];
  agent: OnboardingAgentDraft;
  completedSteps: OnboardingStepId[];
}

export interface OnboardingScreenData {
  title?: string;
  subtitle?: string;
  steps?: readonly OnboardingStepItem[];
  checklist?: readonly OnboardingChecklistItem[];
  workspace?: Partial<OnboardingWorkspaceDraft>;
  teamSizes?: readonly OnboardingTeamSizeOption[];
  tools?: readonly OnboardingToolItem[];
  members?: readonly OnboardingInvitedMember[];
  memberRoles?: readonly string[];
  agent?: Partial<OnboardingAgentDraft>;
  agentRoles?: readonly OnboardingAgentRoleOption[];
}

export interface OnboardingScreenLabels extends DataStateLabels {
  defaultTitle: string;
  stepsNavLabel: string;
  checklistHeading: string;
  checklistProgress: (completed: string, total: string) => string;
  stepCounter: (current: string, total: string) => string;
  stepWorkspaceTitle: string;
  stepToolsTitle: string;
  stepMembersTitle: string;
  stepAgentTitle: string;
  workspaceHeading: string;
  workspaceDescription: string;
  workspaceNameLabel: string;
  workspaceNamePlaceholder: string;
  workspaceDomainLabel: string;
  workspaceDomainPlaceholder: string;
  teamSizeLabel: string;
  workspaceNameError: string;
  saveWorkspaceAction: string;
  toolsHeading: string;
  toolsDescription: string;
  toolsEnabledSummary: (enabled: string, total: string) => string;
  toolRecommendedBadge: string;
  toolEnabledLabel: string;
  toolDisabledLabel: string;
  membersHeading: string;
  membersDescription: string;
  memberEmailLabel: string;
  memberEmailPlaceholder: string;
  memberRoleLabel: string;
  inviteMemberAction: string;
  memberEmailError: string;
  memberDuplicateError: string;
  memberPendingBadge: string;
  memberSentBadge: string;
  membersEmptyHint: string;
  removeMemberLabel: (email: string) => string;
  agentHeading: string;
  agentDescription: string;
  agentNameLabel: string;
  agentNamePlaceholder: string;
  agentRoleLabel: string;
  agentInstructionsLabel: string;
  agentInstructionsPlaceholder: string;
  agentNameError: string;
  createAgentAction: string;
  agentCreatedBadge: string;
  prevStepAction: string;
  nextStepAction: string;
  skipStepAction?: string;
  finishOnboardingAction: string;
}

export interface OnboardingScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeStep?: OnboardingStepId;
  defaultActiveStep?: OnboardingStepId;
  onStepChange?: (stepId: OnboardingStepId) => void;
  completedSteps?: readonly OnboardingStepId[];
  defaultCompletedSteps?: readonly OnboardingStepId[];
  onSaveWorkspace?: (workspace: OnboardingWorkspaceDraft) => void;
  onToggleTool?: (toolId: string, enabled: boolean, tool: OnboardingToolItem) => void;
  onInviteMember?: (member: OnboardingInvitedMember) => void;
  onRemoveMember?: (memberId: string) => void;
  onCreateAgent?: (agent: OnboardingAgentDraft) => void;
  onFinishOnboarding?: (summary: OnboardingCompletionSummary) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingScreenLabels>;
}

export type OnboardingScreenProps<TSource = OnboardingScreenData> = OnboardingScreenBaseProps &
  DataSourceProps<OnboardingScreenData, TSource>;
const ONBOARDING_STEP_ORDER: readonly OnboardingStepId[] = [
  "workspace",
  "tools",
  "members",
  "agent",
];

const DEFAULT_ONBOARDING_TEAM_SIZES: readonly OnboardingTeamSizeOption[] = [
  { id: "1-10", label: "1–10 人", hint: "精简初创团队" },
  { id: "11-50", label: "11–50 人", hint: "成长型研发与运营团队" },
  { id: "51-200", label: "51–200 人", hint: "多部门协同组织" },
  { id: "200+", label: "200 人以上", hint: "大型企业与集团" },
];

const DEFAULT_ONBOARDING_MEMBER_ROLES: readonly string[] = ["管理员", "成员", "只读访客"];

const DEFAULT_ONBOARDING_AGENT_ROLES: readonly OnboardingAgentRoleOption[] = [
  { id: "support", label: "客户支持专员", description: "依据知识库解答产品咨询与工单分流" },
  { id: "research", label: "调研分析助手", description: "汇总内部文档、会议纪要与竞品动态" },
  { id: "ops", label: "流程自动化助手", description: "连接业务工具并执行日常审批与巡检" },
];

const DEFAULT_ONBOARDING_LABELS: OnboardingScreenLabels = {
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

const isOnboardingDataEmpty = (data?: OnboardingScreenData): boolean => {
  if (!data) return true;
  const fields = [data.title, data.workspace, data.agent];
  const lists = [data.steps, data.tools, data.members];
  return fields.every((item) => !item) && lists.every((list) => !list || list.length === 0);
};

const formatOnboardingNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isValidOnboardingEmail = (raw: string): boolean => {
  const email = raw.trim();
  if (email.length < 5 || email.length > 254 || /\s/.test(email)) return false;
  const atIndex = email.indexOf("@");
  if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) return false;
  const domain = email.slice(atIndex + 1);
  const dotIndex = domain.indexOf(".");
  return dotIndex > 0 && dotIndex < domain.length - 1 && !domain.includes("..");
};

const getOnboardingToolMonogram = (tool: OnboardingToolItem): string => {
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

const resolveOnboardingSteps = (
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

const resolveOnboardingChecklist = (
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

const buildInitialCompletedSteps = (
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

const resolveOnboardingTeamSizes = (
  data: OnboardingScreenData,
): readonly OnboardingTeamSizeOption[] =>
  data.teamSizes && data.teamSizes.length > 0 ? data.teamSizes : DEFAULT_ONBOARDING_TEAM_SIZES;

const resolveOnboardingAgentRoles = (
  data: OnboardingScreenData,
): readonly OnboardingAgentRoleOption[] =>
  data.agentRoles && data.agentRoles.length > 0 ? data.agentRoles : DEFAULT_ONBOARDING_AGENT_ROLES;

const buildInitialWorkspaceDraft = (data: OnboardingScreenData): OnboardingWorkspaceDraft => {
  const fallbackSize = resolveOnboardingTeamSizes(data)[0]?.id ?? "1-10";
  const ws = data.workspace;
  return {
    name: ws?.name ?? "",
    teamSize: ws?.teamSize ?? fallbackSize,
    domain: ws?.domain ?? "",
  };
};

const buildInitialAgentDraft = (data: OnboardingScreenData): OnboardingAgentDraft => {
  const fallbackRole = resolveOnboardingAgentRoles(data)[0]?.label ?? "";
  const ag = data.agent;
  return {
    name: ag?.name ?? "",
    role: ag?.role ?? fallbackRole,
    instructions: ag?.instructions ?? "",
  };
};

const useOnboardingControlledState = <T,>(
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

const stripOnboardingProps = (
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
interface OnboardingRailProps {
  subtitle?: string;
  steps: readonly OnboardingStepItem[];
  checklist: readonly OnboardingChecklistItem[];
  activeStep: OnboardingStepId;
  completedStepSet: ReadonlySet<OnboardingStepId>;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: OnboardingStepId) => void;
}

const OnboardingStepNavItem = ({
  step,
  index,
  isActive,
  isCompleted,
  formatValue,
  onSelectStep,
}: {
  step: OnboardingStepItem;
  index: number;
  isActive: boolean;
  isCompleted: boolean;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: OnboardingStepId) => void;
}) => {
  const state = isActive ? "active" : isCompleted ? "completed" : "pending";
  return (
    <button
      type="button"
      data-step-id={step.id}
      aria-current={isActive ? "step" : undefined}
      onClick={() => onSelectStep(step.id)}
      className={onboardingStepNavVariants({ state })}
    >
      <span className={onboardingStepBadgeVariants({ state })} aria-hidden="true">
        {isCompleted ? (
          <Check className="size-3" />
        ) : (
          formatOnboardingNumber(index + 1, formatValue)
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-medium">{step.title}</span>
        {step.description && (
          <span className="mt-0.5 hidden truncate text-[11px] text-muted-foreground @[820px]:block">
            {step.description}
          </span>
        )}
      </span>
    </button>
  );
};

const OnboardingStepNavList = ({
  steps,
  activeStep,
  completedStepSet,
  labels,
  formatValue,
  onSelectStep,
}: {
  steps: readonly OnboardingStepItem[];
  activeStep: OnboardingStepId;
  completedStepSet: ReadonlySet<OnboardingStepId>;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: OnboardingStepId) => void;
}) => {
  const navId = useId();
  return (
    <nav
      aria-label={`${labels.stepsNavLabel} (${navId})`}
      data-slot="onboarding-step-nav"
      className="grid grid-cols-2 gap-1 @[820px]:grid-cols-1"
    >
      {steps.map((step, index) => (
        <OnboardingStepNavItem
          key={step.id}
          step={step}
          index={index}
          isActive={step.id === activeStep}
          isCompleted={completedStepSet.has(step.id)}
          formatValue={formatValue}
          onSelectStep={onSelectStep}
        />
      ))}
    </nav>
  );
};

const OnboardingChecklistRow = ({
  item,
  done,
  onSelectStep,
}: {
  item: OnboardingChecklistItem;
  done: boolean;
  onSelectStep: (stepId: OnboardingStepId) => void;
}) => (
  <li>
    <button
      type="button"
      data-checklist-step={item.stepId}
      data-completed={done ? "true" : "false"}
      onClick={() => onSelectStep(item.stepId)}
      className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1.5 py-1 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
    >
      {done ? (
        <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
          <Check className="size-2.5" aria-hidden="true" />
        </span>
      ) : (
        <Circle className="size-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
      )}
      <span
        className={
          done ? "truncate text-muted-foreground line-through" : "truncate text-foreground"
        }
      >
        {item.label}
      </span>
    </button>
  </li>
);

const OnboardingChecklistProgress = ({
  doneCount,
  totalCount,
  labels,
  formatValue,
}: {
  doneCount: number;
  totalCount: number;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.checklistHeading}</h2>
        <span
          data-slot="onboarding-checklist-progress"
          className="font-mono text-[11px] font-medium text-muted-foreground tabular-nums"
        >
          {labels.checklistProgress(
            formatOnboardingNumber(doneCount, formatValue),
            formatOnboardingNumber(totalCount, formatValue),
          )}
        </span>
      </div>
      <progress
        value={percent}
        max={100}
        aria-label={labels.checklistHeading}
        className="sr-only"
      />
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-all duration-(--ui-duration-fast) motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </>
  );
};

const OnboardingChecklistCard = ({
  checklist,
  completedStepSet,
  labels,
  formatValue,
  onSelectStep,
}: {
  checklist: readonly OnboardingChecklistItem[];
  completedStepSet: ReadonlySet<OnboardingStepId>;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: OnboardingStepId) => void;
}) => {
  const checklistId = useId();
  const doneCount = checklist.filter((item) => completedStepSet.has(item.stepId)).length;
  return (
    <section
      data-slot="onboarding-checklist"
      aria-label={`${labels.checklistHeading} (${checklistId})`}
      className="box-border flex flex-col gap-2.5 rounded-xl bg-secondary/25 p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <OnboardingChecklistProgress
        doneCount={doneCount}
        totalCount={checklist.length}
        labels={labels}
        formatValue={formatValue}
      />
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {checklist.map((item) => (
          <OnboardingChecklistRow
            key={item.id}
            item={item}
            done={completedStepSet.has(item.stepId)}
            onSelectStep={onSelectStep}
          />
        ))}
      </ul>
    </section>
  );
};

const OnboardingRail = (p: OnboardingRailProps) => (
  <aside
    data-slot="onboarding-rail"
    className="box-border flex w-full shrink-0 flex-col gap-4 @[820px]:w-[240px]"
  >
    {p.subtitle && (
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{p.subtitle}</p>
    )}
    <OnboardingStepNavList
      steps={p.steps}
      activeStep={p.activeStep}
      completedStepSet={p.completedStepSet}
      labels={p.labels}
      formatValue={p.formatValue}
      onSelectStep={p.onSelectStep}
    />
    <OnboardingChecklistCard
      checklist={p.checklist}
      completedStepSet={p.completedStepSet}
      labels={p.labels}
      formatValue={p.formatValue}
      onSelectStep={p.onSelectStep}
    />
  </aside>
);
interface OnboardingWorkspaceStepProps {
  draft: OnboardingWorkspaceDraft;
  teamSizes: readonly OnboardingTeamSizeOption[];
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onChangeDraft: (next: OnboardingWorkspaceDraft) => void;
  onSubmit: () => void;
}

const OnboardingWorkspaceFields = ({
  draft,
  errorMessage,
  labels,
  onChangeDraft,
}: {
  draft: OnboardingWorkspaceDraft;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onChangeDraft: (next: OnboardingWorkspaceDraft) => void;
}) => {
  const nameId = useId();
  const domainId = useId();

  return (
    <div className="grid grid-cols-1 gap-4 @[600px]:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={nameId} className="text-xs font-medium text-foreground">
          {labels.workspaceNameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          value={draft.name}
          onChange={(event) => onChangeDraft({ ...draft, name: event.target.value })}
          placeholder={labels.workspaceNamePlaceholder}
          aria-invalid={errorMessage ? true : undefined}
          className={onboardingInputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={domainId} className="text-xs font-medium text-foreground">
          {labels.workspaceDomainLabel}
        </label>
        <input
          id={domainId}
          type="text"
          value={draft.domain ?? ""}
          onChange={(event) => onChangeDraft({ ...draft, domain: event.target.value })}
          placeholder={labels.workspaceDomainPlaceholder}
          className={onboardingInputClass}
        />
      </div>
    </div>
  );
};

const OnboardingTeamSizeFieldset = ({
  teamSizes,
  selectedId,
  label,
  onSelect,
}: {
  teamSizes: readonly OnboardingTeamSizeOption[];
  selectedId: string;
  label: string;
  onSelect: (id: string) => void;
}) => (
  <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
    <legend className="mb-1 text-xs font-medium text-foreground">{label}</legend>
    <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2">
      {teamSizes.map((option) => {
        const selected = selectedId === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(option.id)}
            className={onboardingOptionCardVariants({ selected })}
          >
            <span className="text-xs font-semibold text-foreground">{option.label}</span>
            {option.hint && (
              <span className="text-[11px] text-muted-foreground">{option.hint}</span>
            )}
          </button>
        );
      })}
    </div>
  </fieldset>
);

const OnboardingWorkspaceHeader = ({ labels }: { labels: OnboardingScreenLabels }) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center gap-2">
      <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
        <Building2 className="size-3.5" aria-hidden="true" />
      </span>
      <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
        {labels.workspaceHeading}
      </h2>
    </div>
    <p className="m-0 text-xs text-muted-foreground">{labels.workspaceDescription}</p>
  </div>
);

const OnboardingWorkspaceStep = ({
  draft,
  teamSizes,
  errorMessage,
  labels,
  onChangeDraft,
  onSubmit,
}: OnboardingWorkspaceStepProps) => (
  <form
    data-slot="onboarding-step-workspace"
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
    className="flex flex-col gap-5"
  >
    <OnboardingWorkspaceHeader labels={labels} />
    <OnboardingWorkspaceFields
      draft={draft}
      errorMessage={errorMessage}
      labels={labels}
      onChangeDraft={onChangeDraft}
    />
    <OnboardingTeamSizeFieldset
      teamSizes={teamSizes}
      selectedId={draft.teamSize}
      label={labels.teamSizeLabel}
      onSelect={(teamSize) => onChangeDraft({ ...draft, teamSize })}
    />
    {errorMessage && (
      <p
        role="alert"
        className="m-0 rounded-lg bg-destructive/12 px-3 py-2 text-xs text-destructive"
      >
        {errorMessage}
      </p>
    )}
    <div className="flex items-center justify-start">
      <button type="submit" className={onboardingPrimaryBtnClass}>
        {labels.saveWorkspaceAction}
      </button>
    </div>
  </form>
);

interface OnboardingToolsStepProps {
  tools: readonly OnboardingToolItem[];
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onToggleTool: (tool: OnboardingToolItem) => void;
}

const OnboardingToolRow = ({
  tool,
  labels,
  onToggle,
}: {
  tool: OnboardingToolItem;
  labels: OnboardingScreenLabels;
  onToggle: (tool: OnboardingToolItem) => void;
}) => (
  <li
    data-tool-id={tool.id}
    className="box-border flex items-center justify-between gap-3 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex min-w-0 items-start gap-3">
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/70 font-mono text-[11px] font-semibold text-foreground"
      >
        {getOnboardingToolMonogram(tool)}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-foreground">{tool.name}</span>
          {tool.category && (
            <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10.5px] text-muted-foreground">
              {tool.category}
            </span>
          )}
          {tool.recommended && (
            <span className="rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium text-success">
              {labels.toolRecommendedBadge}
            </span>
          )}
        </div>
        <p className="m-0 mt-1 text-xs text-muted-foreground">{tool.description}</p>
      </div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={tool.enabled}
      aria-label={`${tool.name} ${tool.enabled ? labels.toolEnabledLabel : labels.toolDisabledLabel}`}
      onClick={() => onToggle(tool)}
      className={onboardingSwitchVariants({ checked: tool.enabled })}
    >
      <span className="size-4 rounded-full bg-card shadow-xs" aria-hidden="true" />
    </button>
  </li>
);

const OnboardingToolsStep = ({
  tools,
  labels,
  formatValue,
  onToggleTool,
}: OnboardingToolsStepProps) => {
  const enabledCount = tools.filter((tool) => tool.enabled).length;

  return (
    <section data-slot="onboarding-step-tools" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
              <Plug className="size-3.5" aria-hidden="true" />
            </span>
            <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
              {labels.toolsHeading}
            </h2>
          </div>
          <p className="m-0 text-xs text-muted-foreground">{labels.toolsDescription}</p>
        </div>
        <span
          data-slot="onboarding-tools-summary"
          className="rounded-[5px] bg-success/12 px-2 py-0.5 font-mono text-[11px] font-medium text-success tabular-nums"
        >
          {labels.toolsEnabledSummary(
            formatOnboardingNumber(enabledCount, formatValue),
            formatOnboardingNumber(tools.length, formatValue),
          )}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {tools.map((tool) => (
          <OnboardingToolRow key={tool.id} tool={tool} labels={labels} onToggle={onToggleTool} />
        ))}
      </ul>
    </section>
  );
};
interface OnboardingMembersStepProps {
  members: readonly OnboardingInvitedMember[];
  roles: readonly string[];
  emailInput: string;
  selectedRole: string;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onEmailChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onInvite: () => void;
  onRemoveMember: (memberId: string) => void;
}

const OnboardingMemberItemRow = ({
  member,
  labels,
  onRemoveMember,
}: {
  member: OnboardingInvitedMember;
  labels: OnboardingScreenLabels;
  onRemoveMember: (memberId: string) => void;
}) => (
  <li className="box-border flex items-center justify-between gap-3 rounded-xl bg-card px-3.5 py-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary/70 text-foreground">
        <Mail className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-medium text-foreground">{member.email}</p>
        <p className="m-0 text-[11px] text-muted-foreground">{member.role}</p>
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span
        className={
          member.status === "sent"
            ? "rounded-[5px] bg-success/12 px-2 py-0.5 text-[10.5px] font-medium text-success"
            : "rounded-[5px] bg-warning/14 px-2 py-0.5 text-[10.5px] font-medium text-warning"
        }
      >
        {member.status === "sent" ? labels.memberSentBadge : labels.memberPendingBadge}
      </span>
      <button
        type="button"
        aria-label={labels.removeMemberLabel(member.email)}
        onClick={() => onRemoveMember(member.id)}
        className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 hover:text-destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </li>
);

const OnboardingMembersList = ({
  members,
  labels,
  onRemoveMember,
}: {
  members: readonly OnboardingInvitedMember[];
  labels: OnboardingScreenLabels;
  onRemoveMember: (memberId: string) => void;
}) => {
  if (members.length === 0) {
    return (
      <p className="m-0 rounded-xl bg-secondary/30 px-4 py-6 text-center text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {labels.membersEmptyHint}
      </p>
    );
  }
  return (
    <ul data-slot="onboarding-members-list" className="m-0 flex list-none flex-col gap-2 p-0">
      {members.map((member) => (
        <OnboardingMemberItemRow
          key={member.id}
          member={member}
          labels={labels}
          onRemoveMember={onRemoveMember}
        />
      ))}
    </ul>
  );
};

interface OnboardingInviteFormFieldsProps {
  roles: readonly string[];
  emailInput: string;
  selectedRole: string;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onEmailChange: (value: string) => void;
  onRoleChange: (value: string) => void;
}

const OnboardingInviteFields = (p: OnboardingInviteFormFieldsProps) => {
  const emailId = useId();
  const roleId = useId();
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={emailId} className="text-xs font-medium text-foreground">
          {p.labels.memberEmailLabel}
        </label>
        <input
          id={emailId}
          type="email"
          value={p.emailInput}
          onChange={(event) => p.onEmailChange(event.target.value)}
          placeholder={p.labels.memberEmailPlaceholder}
          aria-invalid={p.errorMessage ? true : undefined}
          className={onboardingInputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={roleId} className="text-xs font-medium text-foreground">
          {p.labels.memberRoleLabel}
        </label>
        <select
          id={roleId}
          value={p.selectedRole}
          onChange={(event) => p.onRoleChange(event.target.value)}
          className={onboardingInputClass}
        >
          {p.roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>
    </>
  );
};

const OnboardingInviteForm = (p: OnboardingInviteFormFieldsProps & { onInvite: () => void }) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      p.onInvite();
    }}
    className="flex flex-col gap-3 rounded-xl bg-secondary/25 p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="grid grid-cols-1 gap-3 @[560px]:grid-cols-[minmax(0,1fr)_140px_auto] @[560px]:items-end">
      <OnboardingInviteFields
        roles={p.roles}
        emailInput={p.emailInput}
        selectedRole={p.selectedRole}
        errorMessage={p.errorMessage}
        labels={p.labels}
        onEmailChange={p.onEmailChange}
        onRoleChange={p.onRoleChange}
      />
      <button type="submit" className={`${onboardingPrimaryBtnClass} h-9`}>
        <Send className="size-3.5" aria-hidden="true" />
        <span>{p.labels.inviteMemberAction}</span>
      </button>
    </div>
    {p.errorMessage && (
      <p
        role="alert"
        className="m-0 rounded-lg bg-destructive/12 px-3 py-2 text-xs text-destructive"
      >
        {p.errorMessage}
      </p>
    )}
  </form>
);

const OnboardingMembersStep = (p: OnboardingMembersStepProps) => (
  <section data-slot="onboarding-step-members" className="flex flex-col gap-4">
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
          <Users className="size-3.5" aria-hidden="true" />
        </span>
        <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
          {p.labels.membersHeading}
        </h2>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{p.labels.membersDescription}</p>
    </div>
    <OnboardingInviteForm
      roles={p.roles}
      emailInput={p.emailInput}
      selectedRole={p.selectedRole}
      errorMessage={p.errorMessage}
      labels={p.labels}
      onEmailChange={p.onEmailChange}
      onRoleChange={p.onRoleChange}
      onInvite={p.onInvite}
    />
    <OnboardingMembersList
      members={p.members}
      labels={p.labels}
      onRemoveMember={p.onRemoveMember}
    />
  </section>
);

interface OnboardingFooterBarProps {
  stepIndex: number;
  totalSteps: number;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
}

const OnboardingFooterBar = (p: OnboardingFooterBarProps) => {
  const isFirst = p.stepIndex <= 0;
  const isLast = p.stepIndex >= p.totalSteps - 1;
  const stepText = p.labels.stepCounter(
    formatOnboardingNumber(p.stepIndex + 1, p.formatValue),
    formatOnboardingNumber(p.totalSteps, p.formatValue),
  );

  return (
    <footer
      data-slot="onboarding-footer"
      className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4"
    >
      <div>
        {!isLast ? (
          <button type="button" onClick={p.onNext} className={onboardingGhostBtnClass}>
            {p.labels.skipStepAction ?? "跳过此步"}
          </button>
        ) : (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">{stepText}</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {!isFirst && (
          <button type="button" onClick={p.onPrev} className={onboardingSecondaryBtnClass}>
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>{p.labels.prevStepAction}</span>
          </button>
        )}
        <button
          type="button"
          onClick={isLast ? p.onFinish : p.onNext}
          className={onboardingPrimaryBtnClass}
        >
          <span>{isLast ? p.labels.finishOnboardingAction : p.labels.nextStepAction}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
};
interface OnboardingAgentStepProps {
  draft: OnboardingAgentDraft;
  roles: readonly OnboardingAgentRoleOption[];
  agentCreated: boolean;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onChangeDraft: (next: OnboardingAgentDraft) => void;
  onCreateAgent: () => void;
}

const OnboardingAgentHeader = ({
  agentCreated,
  labels,
}: {
  agentCreated: boolean;
  labels: OnboardingScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
          <Bot className="size-3.5" aria-hidden="true" />
        </span>
        <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
          {labels.agentHeading}
        </h2>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{labels.agentDescription}</p>
    </div>
    {agentCreated && (
      <span
        data-slot="onboarding-agent-created"
        className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success"
      >
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        <span>{labels.agentCreatedBadge}</span>
      </span>
    )}
  </div>
);

const OnboardingAgentRoleFieldset = ({
  roles,
  selectedRole,
  label,
  onSelect,
}: {
  roles: readonly OnboardingAgentRoleOption[];
  selectedRole: string;
  label: string;
  onSelect: (roleLabel: string) => void;
}) => (
  <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
    <legend className="mb-1 text-xs font-medium text-foreground">{label}</legend>
    <div className="grid grid-cols-1 gap-2.5 @[560px]:grid-cols-3">
      {roles.map((option) => {
        const selected = selectedRole === option.label;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(option.label)}
            className={onboardingOptionCardVariants({ selected })}
          >
            <span className="text-xs font-semibold text-foreground">{option.label}</span>
            {option.description && (
              <span className="text-[11px] text-muted-foreground">{option.description}</span>
            )}
          </button>
        );
      })}
    </div>
  </fieldset>
);

const OnboardingAgentTextFields = ({
  draft,
  errorMessage,
  labels,
  onChangeDraft,
}: {
  draft: OnboardingAgentDraft;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onChangeDraft: (next: OnboardingAgentDraft) => void;
}) => {
  const nameId = useId();
  const instructionsId = useId();
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={nameId} className="text-xs font-medium text-foreground">
          {labels.agentNameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          value={draft.name}
          onChange={(event) => onChangeDraft({ ...draft, name: event.target.value })}
          placeholder={labels.agentNamePlaceholder}
          aria-invalid={errorMessage ? true : undefined}
          className={onboardingInputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={instructionsId} className="text-xs font-medium text-foreground">
          {labels.agentInstructionsLabel}
        </label>
        <textarea
          id={instructionsId}
          rows={3}
          value={draft.instructions ?? ""}
          onChange={(event) => onChangeDraft({ ...draft, instructions: event.target.value })}
          placeholder={labels.agentInstructionsPlaceholder}
          className={onboardingTextareaClass}
        />
      </div>
    </>
  );
};

const OnboardingAgentStep = ({
  draft,
  roles,
  agentCreated,
  errorMessage,
  labels,
  onChangeDraft,
  onCreateAgent,
}: OnboardingAgentStepProps) => (
  <form
    data-slot="onboarding-step-agent"
    onSubmit={(event) => {
      event.preventDefault();
      onCreateAgent();
    }}
    className="flex flex-col gap-4"
  >
    <OnboardingAgentHeader agentCreated={agentCreated} labels={labels} />
    <OnboardingAgentRoleFieldset
      roles={roles}
      selectedRole={draft.role}
      label={labels.agentRoleLabel}
      onSelect={(role) => onChangeDraft({ ...draft, role })}
    />
    <OnboardingAgentTextFields
      draft={draft}
      errorMessage={errorMessage}
      labels={labels}
      onChangeDraft={onChangeDraft}
    />
    {errorMessage && (
      <p
        role="alert"
        className="m-0 rounded-lg bg-destructive/12 px-3 py-2 text-xs text-destructive"
      >
        {errorMessage}
      </p>
    )}
    <div className="flex items-center justify-start">
      <button type="submit" className={onboardingPrimaryBtnClass}>
        {labels.createAgentAction}
      </button>
    </div>
  </form>
);
const useOnboardingWorkspaceSlice = <TSource,>(
  model: OnboardingScreenData,
  labels: OnboardingScreenLabels,
  props: OnboardingScreenProps<TSource>,
  markCompleted: (stepId: OnboardingStepId) => void,
  setActiveStep: (stepId: OnboardingStepId) => void,
) => {
  const [workspaceDraft, setWorkspaceDraft] = useState<OnboardingWorkspaceDraft>(() =>
    buildInitialWorkspaceDraft(model),
  );
  const [workspaceError, setWorkspaceError] = useState("");
  const handleSaveWorkspace = useCallback(() => {
    const trimmedName = workspaceDraft.name.trim();
    if (!trimmedName) {
      setWorkspaceError(labels.workspaceNameError);
      return;
    }
    setWorkspaceError("");
    const cleaned: OnboardingWorkspaceDraft = {
      name: trimmedName,
      teamSize: workspaceDraft.teamSize,
      domain: workspaceDraft.domain?.trim() || undefined,
    };
    markCompleted("workspace");
    props.onSaveWorkspace?.(cleaned);
    setActiveStep("tools");
  }, [labels.workspaceNameError, markCompleted, props, setActiveStep, workspaceDraft]);

  return {
    workspaceDraft,
    setWorkspaceDraft,
    workspaceError,
    setWorkspaceError,
    teamSizes: resolveOnboardingTeamSizes(model),
    handleSaveWorkspace,
  };
};

const useOnboardingToolsSlice = <TSource,>(
  model: OnboardingScreenData,
  props: OnboardingScreenProps<TSource>,
  markCompleted: (stepId: OnboardingStepId) => void,
) => {
  const [toolOverrides, setToolOverrides] = useState<Readonly<Record<string, boolean>>>(() =>
    Object.create(null),
  );
  const resolvedTools = useMemo(
    () =>
      (model.tools ?? []).map((tool) =>
        Object.hasOwn(toolOverrides, tool.id)
          ? { ...tool, enabled: toolOverrides[tool.id]! }
          : tool,
      ),
    [model.tools, toolOverrides],
  );
  const handleToggleTool = useCallback(
    (tool: OnboardingToolItem) => {
      const nextEnabled = !tool.enabled;
      setToolOverrides((prev) =>
        Object.assign(Object.create(null), prev, { [tool.id]: nextEnabled }),
      );
      if (nextEnabled) markCompleted("tools");
      props.onToggleTool?.(tool.id, nextEnabled, { ...tool, enabled: nextEnabled });
    },
    [markCompleted, props],
  );
  return { resolvedTools, handleToggleTool };
};

const buildInvitedMember = (
  rawEmail: string,
  role: string,
  members: readonly OnboardingInvitedMember[],
  labels: OnboardingScreenLabels,
): { error?: string; member?: OnboardingInvitedMember } => {
  const email = rawEmail.trim().toLowerCase();
  if (!isValidOnboardingEmail(email)) return { error: labels.memberEmailError };
  if (members.some((item) => item.email.toLowerCase() === email)) {
    return { error: labels.memberDuplicateError };
  }
  return {
    member: { id: `invite-${Date.now()}-${members.length + 1}`, email, role, status: "sent" },
  };
};

const useOnboardingMembersSlice = <TSource,>(
  model: OnboardingScreenData,
  labels: OnboardingScreenLabels,
  props: OnboardingScreenProps<TSource>,
  markCompleted: (stepId: OnboardingStepId) => void,
) => {
  const memberRoles =
    model.memberRoles && model.memberRoles.length > 0
      ? model.memberRoles
      : DEFAULT_ONBOARDING_MEMBER_ROLES;
  const [members, setMembers] = useState<readonly OnboardingInvitedMember[]>(
    () => model.members ?? [],
  );
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState(() => memberRoles[0] ?? "成员");
  const [memberError, setMemberError] = useState("");
  const handleInviteMember = useCallback(() => {
    const result = buildInvitedMember(memberEmail, memberRole, members, labels);
    if (result.error || !result.member) {
      setMemberError(result.error ?? labels.memberEmailError);
      return;
    }
    setMemberError("");
    setMembers((prev) => [...prev, result.member!]);
    setMemberEmail("");
    markCompleted("members");
    props.onInviteMember?.(result.member);
  }, [labels, markCompleted, memberEmail, memberRole, members, props]);
  const handleRemoveMember = useCallback(
    (memberId: string) => {
      setMembers((prev) => prev.filter((item) => item.id !== memberId));
      props.onRemoveMember?.(memberId);
    },
    [props],
  );
  return {
    members,
    memberRoles,
    memberEmail,
    setMemberEmail,
    memberRole,
    setMemberRole,
    memberError,
    setMemberError,
    handleInviteMember,
    handleRemoveMember,
  };
};

const useOnboardingAgentSlice = <TSource,>(
  model: OnboardingScreenData,
  labels: OnboardingScreenLabels,
  props: OnboardingScreenProps<TSource>,
  completedStepSet: ReadonlySet<OnboardingStepId>,
  markCompleted: (stepId: OnboardingStepId) => void,
) => {
  const [agentDraft, setAgentDraft] = useState<OnboardingAgentDraft>(() =>
    buildInitialAgentDraft(model),
  );
  const [agentCreated, setAgentCreated] = useState(() => completedStepSet.has("agent"));
  const [agentError, setAgentError] = useState("");
  const handleCreateAgent = useCallback(() => {
    const trimmedName = agentDraft.name.trim();
    if (!trimmedName) {
      setAgentError(labels.agentNameError);
      return;
    }
    setAgentError("");
    const cleaned: OnboardingAgentDraft = {
      name: trimmedName,
      role: agentDraft.role.trim(),
      instructions: agentDraft.instructions?.trim() || undefined,
    };
    setAgentCreated(true);
    markCompleted("agent");
    props.onCreateAgent?.(cleaned);
  }, [agentDraft, labels.agentNameError, markCompleted, props]);

  return {
    agentDraft,
    setAgentDraft,
    agentRoles: resolveOnboardingAgentRoles(model),
    agentCreated,
    agentError,
    setAgentError,
    handleCreateAgent,
  };
};

const useOnboardingStepTracking = <TSource,>(
  model: OnboardingScreenData,
  labels: OnboardingScreenLabels,
  props: OnboardingScreenProps<TSource>,
) => {
  const steps = useMemo(() => resolveOnboardingSteps(model.steps, labels), [model.steps, labels]);
  const checklist = useMemo(
    () => resolveOnboardingChecklist(model.checklist, steps),
    [model.checklist, steps],
  );
  const [activeStep, setActiveStep] = useOnboardingControlledState<OnboardingStepId>(
    props.activeStep,
    props.defaultActiveStep ?? "workspace",
    props.onStepChange,
  );
  const [internalCompleted, setInternalCompleted] = useState<OnboardingStepId[]>(() =>
    buildInitialCompletedSteps(model, props.defaultCompletedSteps),
  );
  const completedStepSet = useMemo(
    () => new Set<OnboardingStepId>(props.completedSteps ?? internalCompleted),
    [props.completedSteps, internalCompleted],
  );
  const markCompleted = useCallback(
    (stepId: OnboardingStepId) => {
      if (props.completedSteps !== undefined) return;
      setInternalCompleted((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
    },
    [props.completedSteps],
  );
  return { steps, checklist, activeStep, setActiveStep, completedStepSet, markCompleted };
};

const useOnboardingScreenState = <TSource,>(props: OnboardingScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingScreenData, TSource>(props);
  const model = useMemo<OnboardingScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_LABELS, ...props.labels }),
    [props.labels],
  );
  const tr = useOnboardingStepTracking(model, labels, props);
  const ws = useOnboardingWorkspaceSlice(model, labels, props, tr.markCompleted, tr.setActiveStep);
  const tools = useOnboardingToolsSlice(model, props, tr.markCompleted);
  const mem = useOnboardingMembersSlice(model, labels, props, tr.markCompleted);
  const ag = useOnboardingAgentSlice(model, labels, props, tr.completedStepSet, tr.markCompleted);
  const handleFinish = useCallback(() => {
    props.onFinishOnboarding?.({
      workspace: ws.workspaceDraft,
      enabledToolIds: tools.resolvedTools.filter((item) => item.enabled).map((item) => item.id),
      invitedMembers: [...mem.members],
      agent: ag.agentDraft,
      completedSteps: [...tr.completedStepSet],
    });
  }, [
    ag.agentDraft,
    mem.members,
    props,
    tools.resolvedTools,
    tr.completedStepSet,
    ws.workspaceDraft,
  ]);

  return {
    model,
    labels,
    ...tr,
    ...ws,
    ...tools,
    ...mem,
    ...ag,
    handleFinish,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingDataEmpty(adapted)),
  };
};
const OnboardingSecondarySteps = <TSource,>({
  s,
}: {
  s: ReturnType<typeof useOnboardingScreenState<TSource>>;
}) => {
  if (s.activeStep === "members") {
    return (
      <OnboardingMembersStep
        members={s.members}
        roles={s.memberRoles}
        emailInput={s.memberEmail}
        selectedRole={s.memberRole}
        errorMessage={s.memberError}
        labels={s.labels}
        onEmailChange={(val) => {
          s.setMemberEmail(val);
          if (s.memberError) s.setMemberError("");
        }}
        onRoleChange={s.setMemberRole}
        onInvite={s.handleInviteMember}
        onRemoveMember={s.handleRemoveMember}
      />
    );
  }
  return (
    <OnboardingAgentStep
      draft={s.agentDraft}
      roles={s.agentRoles}
      agentCreated={s.agentCreated}
      errorMessage={s.agentError}
      labels={s.labels}
      onChangeDraft={(next) => {
        s.setAgentDraft(next);
        if (s.agentError) s.setAgentError("");
      }}
      onCreateAgent={s.handleCreateAgent}
    />
  );
};

const OnboardingStepContent = <TSource,>({
  s,
  formatValue,
}: {
  s: ReturnType<typeof useOnboardingScreenState<TSource>>;
  formatValue?: (value: number) => string;
}) => {
  if (s.activeStep === "workspace") {
    return (
      <OnboardingWorkspaceStep
        draft={s.workspaceDraft}
        teamSizes={s.teamSizes}
        errorMessage={s.workspaceError}
        labels={s.labels}
        onChangeDraft={(next) => {
          s.setWorkspaceDraft(next);
          if (s.workspaceError) s.setWorkspaceError("");
        }}
        onSubmit={s.handleSaveWorkspace}
      />
    );
  }
  if (s.activeStep === "tools") {
    return (
      <OnboardingToolsStep
        tools={s.resolvedTools}
        labels={s.labels}
        formatValue={formatValue}
        onToggleTool={s.handleToggleTool}
      />
    );
  }
  return <OnboardingSecondarySteps s={s} />;
};

const OnboardingTopBar = ({
  title,
  activeStepTitle,
  stepIndex,
  totalSteps,
  stepCounter,
  formatValue,
}: {
  title: string;
  activeStepTitle?: string;
  stepIndex: number;
  totalSteps: number;
  stepCounter: (current: string, total: string) => string;
  formatValue?: (value: number) => string;
}) => (
  <header data-slot="onboarding-header" className={onboardingHeaderClass}>
    <div className="flex min-w-0 items-center gap-1.5">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Compass className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{title}</h2>
      </div>
      {activeStepTitle && (
        <>
          <ChevronRight className="size-3 shrink-0 text-muted-foreground/70" aria-hidden="true" />
          <span className="truncate text-xs text-muted-foreground">{activeStepTitle}</span>
        </>
      )}
    </div>
    <span className="inline-flex h-6 shrink-0 items-center rounded-[5px] bg-secondary/70 px-2 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
      {stepCounter(
        formatOnboardingNumber(stepIndex + 1, formatValue),
        formatOnboardingNumber(totalSteps, formatValue),
      )}
    </span>
  </header>
);

const OnboardingMainContent = <TSource,>({
  state,
  stepIndex,
  formatValue,
  onPrev,
  onNext,
}: {
  state: ReturnType<typeof useOnboardingScreenState<TSource>>;
  stepIndex: number;
  formatValue?: (value: number) => string;
  onPrev: () => void;
  onNext: () => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={onboardingScrollClass}
  >
    <div className="mx-auto grid w-full max-w-[912px] flex-1 grid-cols-1 gap-8 px-5 py-6 @[820px]:grid-cols-[240px_minmax(0,600px)] @[820px]:justify-between @[820px]:px-6 @[820px]:py-10">
      <OnboardingRail
        subtitle={state.model.subtitle}
        steps={state.steps}
        checklist={state.checklist}
        activeStep={state.activeStep}
        completedStepSet={state.completedStepSet}
        labels={state.labels}
        formatValue={formatValue}
        onSelectStep={state.setActiveStep}
      />
      <div className="flex min-w-0 flex-col gap-6">
        <OnboardingStepContent s={state} formatValue={formatValue} />
        <OnboardingFooterBar
          stepIndex={stepIndex}
          totalSteps={ONBOARDING_STEP_ORDER.length}
          labels={state.labels}
          formatValue={formatValue}
          onPrev={onPrev}
          onNext={onNext}
          onFinish={state.handleFinish}
        />
      </div>
    </div>
  </div>
);

const OnboardingBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useOnboardingScreenState<TSource>>;
  formatValue?: (value: number) => string;
}) => {
  const stepIndex = ONBOARDING_STEP_ORDER.indexOf(state.activeStep);
  const activeStepItem = state.steps.find((item) => item.id === state.activeStep);
  const goByOffset = (delta: number) => {
    const idx = Math.max(0, Math.min(ONBOARDING_STEP_ORDER.length - 1, stepIndex + delta));
    const targetId = ONBOARDING_STEP_ORDER[idx];
    if (targetId) state.setActiveStep(targetId);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-card">
      <OnboardingTopBar
        title={state.model.title ?? state.labels.defaultTitle}
        activeStepTitle={activeStepItem?.title}
        stepIndex={stepIndex}
        totalSteps={ONBOARDING_STEP_ORDER.length}
        stepCounter={state.labels.stepCounter}
        formatValue={formatValue}
      />
      <OnboardingMainContent
        state={state}
        stepIndex={stepIndex}
        formatValue={formatValue}
        onPrev={() => goByOffset(-1)}
        onNext={() => goByOffset(1)}
      />
    </div>
  );
};

export const OnboardingScreen = <TSource = OnboardingScreenData,>(
  props: OnboardingScreenProps<TSource>,
) => {
  const s = useOnboardingScreenState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-screen"
      className={cn(onboardingRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <OnboardingBody state={s} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
