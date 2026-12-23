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
import { Calendar, Check, Download, Plus, Search, Trash2, UserPlus, Users, X } from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const settingsTeamsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const settingsTeamsNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsTeamsTabBtnVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsTeamsProgressFillVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        default: "bg-primary",
        warning: "bg-warning",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export const settingsTeamsBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] leading-none font-medium",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsTeamsGroupCardVariants = cva(
  "box-border flex w-full min-w-0 cursor-pointer appearance-none flex-col gap-1.5 border-0 px-4 py-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/45 text-foreground",
        false: "bg-card text-foreground hover:bg-secondary/30",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const settingsTeamsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsTeamsCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsTeamsInputClass =
  "box-border h-8 min-w-0 rounded-md border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const settingsTeamsSelectClass =
  "box-border h-8 min-w-0 cursor-pointer rounded-md border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const settingsTeamsPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsTeamsSecondaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-3 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsTeamsDangerGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export type SettingsTeamsMemberStatus = "active" | "invited" | "suspended";

export type SettingsTeamsViewTab = "all" | "members" | "teams";

export type SettingsTeamsSeatTone = "default" | "warning" | "destructive";

export interface SettingsTeamsNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsTeamsSeatSummary {
  used: number;
  total: number;
  pendingInvites?: number;
  planName?: string;
  renewDate?: string;
}

export interface SettingsTeamsRoleOption {
  id: string;
  label: string;
}

export interface SettingsTeamsMemberItem {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  usageLabel: string;
  usagePercent?: number;
  status?: SettingsTeamsMemberStatus;
  teamIds?: readonly string[];
  lastActiveAt?: string;
}

export interface SettingsTeamsGroupItem {
  id: string;
  name: string;
  description?: string;
  memberCount: number;
  leadName?: string;
  monthlyQuotaLabel?: string;
  tag?: string;
}

export interface SettingsTeamsInvitePayload {
  email: string;
  role: string;
  teamId?: string;
}

export interface SettingsTeamsCreateTeamPayload {
  name: string;
  description?: string;
}

export interface SettingsTeamsScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsTeamsNavSection[];
  activeSettingsSection?: string;
  seatSummary?: SettingsTeamsSeatSummary;
  roles?: readonly SettingsTeamsRoleOption[];
  members?: readonly SettingsTeamsMemberItem[];
  teams?: readonly SettingsTeamsGroupItem[];
}

export interface SettingsTeamsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  viewTabsLabel: string;
  tabAll: string;
  tabMembers: string;
  tabTeams: string;
  seatsTitle: string;
  seatsUsageText: (used: string, total: string) => string;
  seatsRemainingText: (remaining: string) => string;
  seatsPendingBadge: (count: string) => string;
  seatsRenewPrefix: (date: string) => string;
  membersSectionTitle: string;
  membersSectionDescription: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  roleFilterLabel: string;
  roleFilterAll: string;
  exportMembersAction: string;
  exportedHint: string;
  inviteMemberAction: string;
  bulkSelectedCount: (count: string) => string;
  bulkRoleLabel: string;
  bulkApplyRoleAction: string;
  bulkRemoveAction: string;
  bulkClearSelectionAction: string;
  selectAllMembersLabel: string;
  selectMemberLabel: (name: string) => string;
  memberColumnLabel: string;
  roleColumnLabel: string;
  planColumnLabel: string;
  usageColumnLabel: string;
  memberRoleSelectLabel: (name: string) => string;
  memberStatusActive: string;
  memberStatusInvited: string;
  memberStatusSuspended: string;
  membersEmptyFilter: string;
  teamsSectionTitle: string;
  teamsSectionDescription: string;
  createTeamAction: string;
  teamNameLabel: string;
  teamNamePlaceholder: string;
  teamDescriptionLabel: string;
  teamDescriptionPlaceholder: string;
  submitCreateTeamAction: string;
  teamMemberCount: (count: string) => string;
  teamLeadPrefix: (name: string) => string;
  teamsEmpty: string;
  inviteDialogTitle: string;
  inviteDialogDescription: string;
  inviteEmailLabel: string;
  inviteEmailPlaceholder: string;
  inviteRoleLabel: string;
  inviteTeamLabel: string;
  inviteNoTeamOption: string;
  inviteInvalidEmailError: string;
  inviteSubmitAction: string;
  cancelAction: string;
  defaultRoleOwner: string;
  defaultRoleAdmin: string;
  defaultRoleMember: string;
  defaultRoleViewer: string;
}

export interface SettingsTeamsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  activeTab?: SettingsTeamsViewTab;
  defaultActiveTab?: SettingsTeamsViewTab;
  onTabChange?: (tab: SettingsTeamsViewTab) => void;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  roleFilter?: string;
  defaultRoleFilter?: string;
  onRoleFilterChange?: (role: string) => void;
  selectedTeamId?: string;
  defaultSelectedTeamId?: string;
  onSelectTeam?: (teamId: string) => void;
  onExportMembers?: (memberIds: readonly string[]) => void;
  onInviteMember?: (payload: SettingsTeamsInvitePayload) => void;
  onChangeMemberRole?: (memberId: string, role: string) => void;
  onBulkRoleChange?: (memberIds: readonly string[], role: string) => void;
  onBulkRemove?: (memberIds: readonly string[]) => void;
  onCreateTeam?: (payload: SettingsTeamsCreateTeamPayload) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsTeamsScreenLabels>;
}

export type SettingsTeamsScreenProps<TSource = SettingsTeamsScreenData> =
  SettingsTeamsScreenBaseProps & DataSourceProps<SettingsTeamsScreenData, TSource>;
const DEFAULT_SETTINGS_TEAMS_LABELS: SettingsTeamsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "成员与团队设置",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  viewTabsLabel: "成员与团队视图切换",
  tabAll: "全部",
  tabMembers: "成员明细",
  tabTeams: "团队分组",
  seatsTitle: "席位使用一览",
  seatsUsageText: (used, total) => `已用 ${used} / ${total} 席位`,
  seatsRemainingText: (remaining) => `剩余 ${remaining} 个可用席位`,
  seatsPendingBadge: (count) => `${count} 条待接受邀请`,
  seatsRenewPrefix: (date) => `下个账单周期：${date}`,
  membersSectionTitle: "工作区成员",
  membersSectionDescription: "按姓名、邮箱或角色筛选成员，支持勾选批量调整角色或移出团队。",
  searchPlaceholder: "搜索成员姓名或邮箱…",
  searchAriaLabel: "搜索工作区成员",
  roleFilterLabel: "按角色筛选",
  roleFilterAll: "全部角色",
  exportMembersAction: "导出成员",
  exportedHint: "已导出当前成员列表",
  inviteMemberAction: "邀请成员",
  bulkSelectedCount: (count) => `已选 ${count} 位成员`,
  bulkRoleLabel: "批量目标角色",
  bulkApplyRoleAction: "应用角色",
  bulkRemoveAction: "移出团队",
  bulkClearSelectionAction: "取消选择",
  selectAllMembersLabel: "全选当前成员",
  selectMemberLabel: (name) => `选择成员 ${name}`,
  memberColumnLabel: "成员",
  roleColumnLabel: "角色",
  planColumnLabel: "套餐",
  usageColumnLabel: "当月用量",
  memberRoleSelectLabel: (name) => `修改 ${name} 的角色`,
  memberStatusActive: "正常",
  memberStatusInvited: "待加入",
  memberStatusSuspended: "已停用",
  membersEmptyFilter: "当前筛选条件下没有匹配的成员。",
  teamsSectionTitle: "团队分组管理",
  teamsSectionDescription: "按部门或项目组织成员分组，统一管理配额与协作范围。",
  createTeamAction: "新建团队",
  teamNameLabel: "团队名称",
  teamNamePlaceholder: "例如：数据工程组",
  teamDescriptionLabel: "团队职责说明",
  teamDescriptionPlaceholder: "简述该团队的业务范围与协作目标",
  submitCreateTeamAction: "确认创建",
  teamMemberCount: (count) => `${count} 位成员`,
  teamLeadPrefix: (name) => `负责人：${name}`,
  teamsEmpty: "当前尚未创建任何团队分组。",
  inviteDialogTitle: "邀请新成员加入工作区",
  inviteDialogDescription: "输入成员企业邮箱并指定初始角色，发出邀请后立即占用可用席位。",
  inviteEmailLabel: "成员邮箱",
  inviteEmailPlaceholder: "name@company.example",
  inviteRoleLabel: "初始角色",
  inviteTeamLabel: "所属团队（可选）",
  inviteNoTeamOption: "暂不分配团队",
  inviteInvalidEmailError: "请输入有效的邮箱地址。",
  inviteSubmitAction: "发送邀请",
  cancelAction: "取消",
  defaultRoleOwner: "所有者",
  defaultRoleAdmin: "管理员",
  defaultRoleMember: "成员",
  defaultRoleViewer: "只读访客",
};

const resolveSettingsTeamsInitialSection = (
  preferred: string | undefined,
  model: SettingsTeamsScreenData,
): string => preferred ?? model.activeSettingsSection ?? model.settingsSections?.[0]?.id ?? "";

const resolveSettingsTeamsInitialTeam = (
  preferred: string | undefined,
  model: SettingsTeamsScreenData,
): string => preferred ?? model.teams?.[0]?.id ?? "";

const isSettingsTeamsDataEmpty = (data?: SettingsTeamsScreenData): boolean => {
  if (!data) return true;
  const hasMembers = Boolean(data.members && data.members.length > 0);
  const hasTeams = Boolean(data.teams && data.teams.length > 0);
  return !hasMembers && !hasTeams && !data.seatSummary;
};

const resolveSettingsTeamsRoles = (
  roles: readonly SettingsTeamsRoleOption[] | undefined,
  labels: SettingsTeamsScreenLabels,
): readonly SettingsTeamsRoleOption[] => {
  if (roles && roles.length > 0) return roles;
  return [
    { id: "owner", label: labels.defaultRoleOwner },
    { id: "admin", label: labels.defaultRoleAdmin },
    { id: "member", label: labels.defaultRoleMember },
    { id: "viewer", label: labels.defaultRoleViewer },
  ];
};

const formatSettingsTeamsNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const computeSettingsTeamsPercent = (used: number, total: number): number => {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((used / total) * 100)));
};

const resolveSettingsTeamsSeatTone = (percent: number): SettingsTeamsSeatTone => {
  if (percent >= 95) return "destructive";
  if (percent >= 80) return "warning";
  return "default";
};

const resolveSettingsTeamsMemberStatusTone = (
  status: SettingsTeamsMemberStatus | undefined,
): "success" | "warning" | "destructive" | "muted" => {
  if (status === "invited") return "warning";
  if (status === "suspended") return "destructive";
  if (status === "active") return "success";
  return "muted";
};

const resolveSettingsTeamsMemberStatusLabel = (
  status: SettingsTeamsMemberStatus | undefined,
  labels: SettingsTeamsScreenLabels,
): string => {
  if (status === "invited") return labels.memberStatusInvited;
  if (status === "suspended") return labels.memberStatusSuspended;
  return labels.memberStatusActive;
};

const filterSettingsTeamsMembers = (
  members: readonly SettingsTeamsMemberItem[],
  query: string,
  roleFilter: string,
): readonly SettingsTeamsMemberItem[] => {
  const normalized = query.trim().toLowerCase();
  return members.filter((member) => {
    if (roleFilter && roleFilter !== "all" && member.role !== roleFilter) return false;
    if (!normalized) return true;
    return (
      member.name.toLowerCase().includes(normalized) ||
      member.email.toLowerCase().includes(normalized)
    );
  });
};

const isValidSettingsTeamsEmail = (value: string): boolean => {
  const trimmed = value.trim();
  if (trimmed.length < 5 || trimmed.length > 254 || trimmed.includes(" ")) return false;
  const parts = trimmed.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  return Boolean(
    local && domain && domain.includes(".") && !domain.startsWith(".") && !domain.endsWith("."),
  );
};

interface SettingsTeamsNavGroup {
  group: string;
  items: readonly SettingsTeamsNavSection[];
}

const groupSettingsTeamsSections = (
  sections: readonly SettingsTeamsNavSection[],
): readonly SettingsTeamsNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsTeamsNavSection[]>();
  for (const section of sections) {
    const key = section.group ?? "";
    const existing = buckets.get(key);
    if (existing) {
      existing.push(section);
    } else {
      order.push(key);
      buckets.set(key, [section]);
    }
  }
  return order.map((group) => ({ group, items: buckets.get(group) ?? [] }));
};

const useSettingsTeamsControlledState = <T,>(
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

const stripSettingsTeamsProps = (
  props: SettingsTeamsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    activeSettingsSection: _ass,
    defaultActiveSettingsSection: _dass,
    onSelectSettingsSection: _osss,
    activeTab: _at,
    defaultActiveTab: _dat,
    onTabChange: _otc,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchChange: _osc,
    roleFilter: _rf,
    defaultRoleFilter: _drf,
    onRoleFilterChange: _orfc,
    selectedTeamId: _sti,
    defaultSelectedTeamId: _dsti,
    onSelectTeam: _ost,
    onExportMembers: _oem,
    onInviteMember: _oim,
    onChangeMemberRole: _ocmr,
    onBulkRoleChange: _obrc,
    onBulkRemove: _obr,
    onCreateTeam: _oct,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface SettingsTeamsSidebarProps {
  heading?: string;
  sections: readonly SettingsTeamsNavSection[];
  activeSectionId: string;
  labels: SettingsTeamsScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsTeamsNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsTeamsNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{group.group}</p>
    )}
    <div className="flex flex-wrap gap-1 @[760px]:flex-col">
      {group.items.map((item) => {
        const isActive = item.id === activeSectionId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelectSection(item.id)}
            className={settingsTeamsNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10.5px] leading-none text-muted-foreground tabular-nums">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

const SettingsTeamsSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsTeamsSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsTeamsSections(sections);

  return (
    <div
      data-slot="settings-teams-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/30 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsTeamsNavGroupBlock
            key={group.group || "default"}
            group={group}
            activeSectionId={activeSectionId}
            onSelectSection={onSelectSection}
          />
        ))}
      </nav>
    </div>
  );
};

interface SettingsTeamsHeaderProps {
  title?: string;
  subtitle?: string;
  activeTab: SettingsTeamsViewTab;
  labels: SettingsTeamsScreenLabels;
  onTabChange: (tab: SettingsTeamsViewTab) => void;
}

const VIEW_TABS: readonly SettingsTeamsViewTab[] = ["all", "members", "teams"];

const resolveTabLabel = (tab: SettingsTeamsViewTab, labels: SettingsTeamsScreenLabels): string => {
  if (tab === "members") return labels.tabMembers;
  if (tab === "teams") return labels.tabTeams;
  return labels.tabAll;
};

const SettingsTeamsHeader = ({
  title,
  subtitle,
  activeTab,
  labels,
  onTabChange,
}: SettingsTeamsHeaderProps) => (
  <header
    data-slot="settings-teams-header"
    className="flex flex-wrap items-end justify-between gap-3 border-b border-border/50 pb-4"
  >
    <div className="flex min-w-0 flex-col gap-1">
      <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
        {title ?? labels.defaultTitle}
      </h2>
      {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
    </div>
    <div
      role="tablist"
      aria-label={labels.viewTabsLabel}
      className="inline-flex items-center gap-1 rounded-[10px] bg-secondary/45 p-1"
    >
      {VIEW_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={activeTab === tab}
          onClick={() => onTabChange(tab)}
          className={settingsTeamsTabBtnVariants({ active: activeTab === tab })}
        >
          {resolveTabLabel(tab, labels)}
        </button>
      ))}
    </div>
  </header>
);
const buildInvitedMember = (
  payload: SettingsTeamsInvitePayload,
  index: number,
  planName?: string,
): SettingsTeamsMemberItem => ({
  id: `invited-${index}`,
  name: payload.email.split("@")[0] ?? payload.email,
  email: payload.email,
  role: payload.role,
  plan: planName ?? "Team",
  usageLabel: "0 次调用",
  status: "invited",
  teamIds: payload.teamId ? [payload.teamId] : undefined,
});

const useTeamsMemberCollection = (
  model: SettingsTeamsScreenData,
  onChangeMemberRole?: (memberId: string, role: string) => void,
  onBulkRoleChange?: (memberIds: readonly string[], role: string) => void,
  onBulkRemove?: (memberIds: readonly string[]) => void,
  onInviteMember?: (payload: SettingsTeamsInvitePayload) => void,
) => {
  const [roleOverrides, setRoleOverrides] = useState<ReadonlyMap<string, string>>(() => new Map());
  const [removedIds, setRemovedIds] = useState<readonly string[]>([]);
  const [addedMembers, setAddedMembers] = useState<readonly SettingsTeamsMemberItem[]>([]);
  const members = useMemo(() => {
    const removedSet = new Set(removedIds);
    return [...(model.members ?? []), ...addedMembers]
      .filter((member) => !removedSet.has(member.id))
      .map((member) => ({ ...member, role: roleOverrides.get(member.id) ?? member.role }));
  }, [model.members, addedMembers, removedIds, roleOverrides]);
  const changeRole = (memberId: string, role: string) => {
    setRoleOverrides((prev) => new Map(prev).set(memberId, role));
    onChangeMemberRole?.(memberId, role);
  };
  const bulkChangeRole = (ids: readonly string[], role: string) => {
    setRoleOverrides((prev) => {
      const next = new Map(prev);
      for (const id of ids) next.set(id, role);
      return next;
    });
    onBulkRoleChange?.(ids, role);
  };
  const bulkRemove = (ids: readonly string[]) => {
    setRemovedIds((prev) => [...new Set([...prev, ...ids])]);
    onBulkRemove?.(ids);
  };
  const inviteMember = (payload: SettingsTeamsInvitePayload) => {
    const item = buildInvitedMember(payload, addedMembers.length + 1, model.seatSummary?.planName);
    setAddedMembers((prev) => [...prev, item]);
    onInviteMember?.(payload);
  };
  return {
    members,
    invitedCount: addedMembers.length,
    removedCount: removedIds.length,
    changeRole,
    bulkChangeRole,
    bulkRemove,
    inviteMember,
  };
};

const useTeamsFiltersAndSelection = <TSource,>(
  props: SettingsTeamsScreenProps<TSource>,
  model: SettingsTeamsScreenData,
) => {
  const [activeSection, setActiveSection] = useSettingsTeamsControlledState(
    props.activeSettingsSection,
    resolveSettingsTeamsInitialSection(props.defaultActiveSettingsSection, model),
    props.onSelectSettingsSection,
  );
  const [activeTab, setActiveTab] = useSettingsTeamsControlledState(
    props.activeTab,
    props.defaultActiveTab ?? "all",
    props.onTabChange,
  );
  const [searchQuery, setSearchQuery] = useSettingsTeamsControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [roleFilter, setRoleFilter] = useSettingsTeamsControlledState(
    props.roleFilter,
    props.defaultRoleFilter ?? "all",
    props.onRoleFilterChange,
  );
  const [selectedTeamId, setSelectedTeamId] = useSettingsTeamsControlledState(
    props.selectedTeamId,
    resolveSettingsTeamsInitialTeam(props.defaultSelectedTeamId, model),
    props.onSelectTeam,
  );
  return {
    activeSection,
    setActiveSection,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    selectedTeamId,
    setSelectedTeamId,
  };
};

const useTeamsSelectionActions = (
  filteredMembers: readonly SettingsTeamsMemberItem[],
  bulkChangeRole: (ids: readonly string[], role: string) => void,
  bulkRemove: (ids: readonly string[]) => void,
  defaultBulkRole: string,
) => {
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [bulkRole, setBulkRole] = useState(defaultBulkRole);
  const visibleIdSet = useMemo(
    () => new Set(filteredMembers.map((member) => member.id)),
    [filteredMembers],
  );
  const activeSelectedIds = useMemo(
    () => selectedIds.filter((id) => visibleIdSet.has(id)),
    [selectedIds, visibleIdSet],
  );
  const toggleSelectMember = (memberId: string) => {
    setSelectedIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId],
    );
  };
  const toggleSelectAll = () => {
    const allIds = filteredMembers.map((member) => member.id);
    const allChecked = allIds.length > 0 && allIds.every((id) => activeSelectedIds.includes(id));
    setSelectedIds(allChecked ? [] : allIds);
  };
  const applyBulkRole = () => {
    if (activeSelectedIds.length === 0) return;
    bulkChangeRole(activeSelectedIds, bulkRole);
    setSelectedIds([]);
  };
  const applyBulkRemove = () => {
    if (activeSelectedIds.length === 0) return;
    bulkRemove(activeSelectedIds);
    setSelectedIds([]);
  };
  return {
    activeSelectedIds,
    bulkRole,
    setBulkRole,
    toggleSelectMember,
    toggleSelectAll,
    applyBulkRole,
    applyBulkRemove,
    clearSelection: () => setSelectedIds([]),
  };
};

const useTeamsGroupList = (
  baseTeams: readonly SettingsTeamsGroupItem[] | undefined,
  onSelectTeam: (teamId: string) => void,
  onCreateTeam?: (payload: SettingsTeamsCreateTeamPayload) => void,
) => {
  const [addedTeams, setAddedTeams] = useState<readonly SettingsTeamsGroupItem[]>([]);
  const teams = useMemo(() => [...(baseTeams ?? []), ...addedTeams], [baseTeams, addedTeams]);
  const createTeam = (payload: SettingsTeamsCreateTeamPayload) => {
    const created: SettingsTeamsGroupItem = {
      id: `team-custom-${addedTeams.length + 1}`,
      name: payload.name,
      description: payload.description,
      memberCount: 1,
    };
    setAddedTeams((prev) => [...prev, created]);
    onSelectTeam(created.id);
    onCreateTeam?.(payload);
  };
  return { teams, createTeam };
};

const useTeamsToolbarActionState = (
  filteredMembers: readonly SettingsTeamsMemberItem[],
  inviteMember: (payload: SettingsTeamsInvitePayload) => void,
  onExportMembers?: (ids: readonly string[]) => void,
) => {
  const [exported, setExported] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const exportMembers = () => {
    setExported(true);
    onExportMembers?.(filteredMembers.map((member) => member.id));
  };
  const submitInvite = (payload: SettingsTeamsInvitePayload) => {
    inviteMember(payload);
    setInviteOpen(false);
  };
  return { exported, inviteOpen, setInviteOpen, exportMembers, submitInvite };
};

const useTeamsMembersBundle = <TSource,>(
  props: SettingsTeamsScreenProps<TSource>,
  model: SettingsTeamsScreenData,
  searchQuery: string,
  roleFilter: string,
  defaultBulkRole: string,
) => {
  const memberCollection = useTeamsMemberCollection(
    model,
    props.onChangeMemberRole,
    props.onBulkRoleChange,
    props.onBulkRemove,
    props.onInviteMember,
  );
  const filteredMembers = useMemo(
    () => filterSettingsTeamsMembers(memberCollection.members, searchQuery, roleFilter),
    [memberCollection.members, searchQuery, roleFilter],
  );
  const selection = useTeamsSelectionActions(
    filteredMembers,
    memberCollection.bulkChangeRole,
    memberCollection.bulkRemove,
    defaultBulkRole,
  );
  const toolbar = useTeamsToolbarActionState(
    filteredMembers,
    memberCollection.inviteMember,
    props.onExportMembers,
  );
  return { memberCollection, filteredMembers, interactive: { ...selection, ...toolbar }, toolbar };
};

const useSettingsTeamsState = <TSource,>(props: SettingsTeamsScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsTeamsScreenData, TSource>(props);
  const model = useMemo<SettingsTeamsScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsTeamsScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_TEAMS_LABELS, ...props.labels }),
    [props.labels],
  );
  const roles = useMemo(
    () => resolveSettingsTeamsRoles(model.roles, labels),
    [model.roles, labels],
  );
  const filters = useTeamsFiltersAndSelection(props, model);
  const { teams, createTeam } = useTeamsGroupList(
    model.teams,
    filters.setSelectedTeamId,
    props.onCreateTeam,
  );
  const bundle = useTeamsMembersBundle(
    props,
    model,
    filters.searchQuery,
    filters.roleFilter,
    roles[2]?.id ?? roles[0]?.id ?? "member",
  );
  const { invitedCount, removedCount } = bundle.memberCollection;

  return {
    model,
    labels,
    roles,
    teams,
    sections: model.settingsSections ?? [],
    filteredMembers: bundle.filteredMembers,
    usedSeats: (model.seatSummary?.used ?? 0) + invitedCount - removedCount,
    pendingInvites: (model.seatSummary?.pendingInvites ?? 0) + invitedCount,
    filters,
    memberCollection: bundle.memberCollection,
    interactive: bundle.interactive,
    createTeam,
    submitInvite: bundle.toolbar.submitInvite,
    resolvedStatus: resolveDataStatus(props.status, isSettingsTeamsDataEmpty(adapted)),
  };
};
interface TeamsSeatsSummaryHeaderProps {
  seatSummary: SettingsTeamsSeatSummary;
  usedText: string;
  totalText: string;
  remainingText: string;
  pendingOverride: number;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
}

const TeamsSeatsSummaryHeader = ({
  seatSummary,
  usedText,
  totalText,
  remainingText,
  pendingOverride,
  labels,
  formatValue,
}: TeamsSeatsSummaryHeaderProps) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex min-w-0 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {labels.seatsUsageText(usedText, totalText)}
        </span>
        {seatSummary.planName && (
          <span className={settingsTeamsBadgeVariants({ tone: "muted" })}>
            {seatSummary.planName}
          </span>
        )}
        {pendingOverride > 0 && (
          <span
            className={`${settingsTeamsBadgeVariants({ tone: "warning" })} font-mono tabular-nums`}
          >
            {labels.seatsPendingBadge(formatSettingsTeamsNumber(pendingOverride, formatValue))}
          </span>
        )}
      </div>
      <p className="m-0 font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.seatsRemainingText(remainingText)}
      </p>
    </div>
    {seatSummary.renewDate && (
      <span className="inline-flex items-center gap-1 rounded-[10px] bg-secondary/45 px-2.5 py-1 font-mono text-[11px] text-muted-foreground tabular-nums">
        <Calendar className="size-3 shrink-0" aria-hidden="true" />
        {labels.seatsRenewPrefix(seatSummary.renewDate)}
      </span>
    )}
  </div>
);

const TeamsSeatsProgressBar = ({
  percent,
  tone,
  label,
}: {
  percent: number;
  tone: SettingsTeamsSeatTone;
  label: string;
}) => (
  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-secondary">
    <progress aria-label={label} value={percent} max={100} className="sr-only" />
    <div
      aria-hidden="true"
      className={settingsTeamsProgressFillVariants({ tone })}
      style={{ width: `${percent}%` }}
    />
  </div>
);

interface SettingsTeamsSeatsCardProps {
  seatSummary?: SettingsTeamsSeatSummary;
  usedOverride: number;
  pendingOverride: number;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
}

const SettingsTeamsSeatsCard = ({
  seatSummary,
  usedOverride,
  pendingOverride,
  labels,
  formatValue,
}: SettingsTeamsSeatsCardProps) => {
  if (!seatSummary) return null;
  const used = Math.max(0, usedOverride);
  const total = Math.max(0, seatSummary.total);
  const remaining = Math.max(0, total - used);
  const percent = computeSettingsTeamsPercent(used, total);

  return (
    <section data-slot="settings-teams-seats-card" className="flex min-w-0 flex-col gap-2.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.seatsTitle}</h2>
      <div className={`${settingsTeamsCardClass} gap-3 px-4 py-3.5`}>
        <TeamsSeatsSummaryHeader
          seatSummary={seatSummary}
          usedText={formatSettingsTeamsNumber(used, formatValue)}
          totalText={formatSettingsTeamsNumber(total, formatValue)}
          remainingText={formatSettingsTeamsNumber(remaining, formatValue)}
          pendingOverride={pendingOverride}
          labels={labels}
          formatValue={formatValue}
        />
        <TeamsSeatsProgressBar
          percent={percent}
          tone={resolveSettingsTeamsSeatTone(percent)}
          label={labels.seatsTitle}
        />
      </div>
    </section>
  );
};
const TeamsToolbarFilters = ({
  searchQuery,
  roleFilter,
  roles,
  labels,
  onSearchChange,
  onRoleFilterChange,
}: {
  searchQuery: string;
  roleFilter: string;
  roles: readonly SettingsTeamsRoleOption[];
  labels: SettingsTeamsScreenLabels;
  onSearchChange: (query: string) => void;
  onRoleFilterChange: (role: string) => void;
}) => (
  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
    <div className="relative flex min-w-[200px] flex-1 items-center">
      <Search
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={searchQuery}
        aria-label={labels.searchAriaLabel}
        placeholder={labels.searchPlaceholder}
        onChange={(event) => onSearchChange(event.target.value)}
        className={`${settingsTeamsInputClass} w-full pl-8`}
      />
    </div>
    <select
      aria-label={labels.roleFilterLabel}
      value={roleFilter}
      onChange={(event) => onRoleFilterChange(event.target.value)}
      className={settingsTeamsSelectClass}
    >
      <option value="all">{labels.roleFilterAll}</option>
      {roles.map((role) => (
        <option key={role.id} value={role.id}>
          {role.label}
        </option>
      ))}
    </select>
  </div>
);

const TeamsToolbarActions = ({
  exported,
  labels,
  onExportMembers,
  onOpenInvite,
}: {
  exported: boolean;
  labels: SettingsTeamsScreenLabels;
  onExportMembers: () => void;
  onOpenInvite: () => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    {exported && (
      <span className="inline-flex items-center gap-1 text-[11px] text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.exportedHint}
      </span>
    )}
    <button
      type="button"
      data-slot="settings-teams-export-btn"
      onClick={onExportMembers}
      className={settingsTeamsSecondaryBtnClass}
    >
      <Download className="size-3.5" aria-hidden="true" />
      {labels.exportMembersAction}
    </button>
    <button
      type="button"
      data-slot="settings-teams-invite-btn"
      onClick={onOpenInvite}
      className={settingsTeamsPrimaryBtnClass}
    >
      <UserPlus className="size-3.5" aria-hidden="true" />
      {labels.inviteMemberAction}
    </button>
  </div>
);

const TeamsMembersToolbar = ({
  searchQuery,
  roleFilter,
  roles,
  exported,
  labels,
  onSearchChange,
  onRoleFilterChange,
  onExportMembers,
  onOpenInvite,
}: {
  searchQuery: string;
  roleFilter: string;
  roles: readonly SettingsTeamsRoleOption[];
  exported: boolean;
  labels: SettingsTeamsScreenLabels;
  onSearchChange: (query: string) => void;
  onRoleFilterChange: (role: string) => void;
  onExportMembers: () => void;
  onOpenInvite: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/50 px-4 py-3">
    <TeamsToolbarFilters
      searchQuery={searchQuery}
      roleFilter={roleFilter}
      roles={roles}
      labels={labels}
      onSearchChange={onSearchChange}
      onRoleFilterChange={onRoleFilterChange}
    />
    <TeamsToolbarActions
      exported={exported}
      labels={labels}
      onExportMembers={onExportMembers}
      onOpenInvite={onOpenInvite}
    />
  </div>
);

const TeamsBulkRoleControls = ({
  bulkRole,
  roles,
  labels,
  onBulkRoleSelectChange,
  onApplyBulkRole,
}: {
  bulkRole: string;
  roles: readonly SettingsTeamsRoleOption[];
  labels: SettingsTeamsScreenLabels;
  onBulkRoleSelectChange: (role: string) => void;
  onApplyBulkRole: () => void;
}) => (
  <>
    <select
      aria-label={labels.bulkRoleLabel}
      value={bulkRole}
      onChange={(event) => onBulkRoleSelectChange(event.target.value)}
      className="box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      {roles.map((role) => (
        <option key={role.id} value={role.id}>
          {role.label}
        </option>
      ))}
    </select>
    <button
      type="button"
      data-slot="settings-teams-bulk-role-apply"
      onClick={onApplyBulkRole}
      className="box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      {labels.bulkApplyRoleAction}
    </button>
  </>
);

interface TeamsBulkActionBarProps {
  selectedCount: number;
  bulkRole: string;
  roles: readonly SettingsTeamsRoleOption[];
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
  onBulkRoleSelectChange: (role: string) => void;
  onApplyBulkRole: () => void;
  onBulkRemove: () => void;
  onClearSelection: () => void;
}

const TeamsBulkActionBar = (props: TeamsBulkActionBarProps) => {
  if (props.selectedCount === 0) return null;

  return (
    <div className="border-b border-border/50 px-4 py-2.5">
      <div
        data-slot="settings-teams-bulk-bar"
        className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-secondary/45 px-3 py-2"
      >
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {props.labels.bulkSelectedCount(
            formatSettingsTeamsNumber(props.selectedCount, props.formatValue),
          )}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <TeamsBulkRoleControls
            bulkRole={props.bulkRole}
            roles={props.roles}
            labels={props.labels}
            onBulkRoleSelectChange={props.onBulkRoleSelectChange}
            onApplyBulkRole={props.onApplyBulkRole}
          />
          <button
            type="button"
            data-slot="settings-teams-bulk-remove"
            onClick={props.onBulkRemove}
            className={settingsTeamsDangerGhostBtnClass}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            {props.labels.bulkRemoveAction}
          </button>
          <button
            type="button"
            onClick={props.onClearSelection}
            className="box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent px-2 text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
          >
            {props.labels.bulkClearSelectionAction}
          </button>
        </div>
      </div>
    </div>
  );
};
const TeamsMemberIdentityCell = ({
  member,
  labels,
}: {
  member: SettingsTeamsMemberItem;
  labels: SettingsTeamsScreenLabels;
}) => {
  const showStatus = member.status && member.status !== "active";

  return (
    <td className="px-4 py-3 align-middle">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-foreground">{member.name}</span>
        {showStatus && (
          <span
            className={settingsTeamsBadgeVariants({
              tone: resolveSettingsTeamsMemberStatusTone(member.status),
            })}
          >
            {resolveSettingsTeamsMemberStatusLabel(member.status, labels)}
          </span>
        )}
      </div>
      <div className="font-mono text-[11px] text-muted-foreground tabular-nums">{member.email}</div>
    </td>
  );
};

const TeamsMemberUsageCell = ({ member }: { member: SettingsTeamsMemberItem }) => {
  const usagePercent =
    member.usagePercent === undefined ? undefined : Math.max(0, Math.min(100, member.usagePercent));

  return (
    <td className="px-4 py-3 align-middle whitespace-nowrap">
      <div className="flex min-w-[120px] flex-col gap-1">
        <span className="font-mono text-xs text-foreground tabular-nums">{member.usageLabel}</span>
        {usagePercent !== undefined && (
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
            <div
              className={settingsTeamsProgressFillVariants({
                tone: usagePercent >= 90 ? "warning" : "default",
              })}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        )}
      </div>
    </td>
  );
};

const TeamsMemberRow = ({
  member,
  checked,
  roles,
  labels,
  onToggleSelect,
  onChangeRole,
}: {
  member: SettingsTeamsMemberItem;
  checked: boolean;
  roles: readonly SettingsTeamsRoleOption[];
  labels: SettingsTeamsScreenLabels;
  onToggleSelect: () => void;
  onChangeRole: (role: string) => void;
}) => (
  <tr data-slot="settings-teams-member-row" data-member-id={member.id}>
    <td className="w-10 px-4 py-3 align-middle">
      <input
        type="checkbox"
        checked={checked}
        aria-label={labels.selectMemberLabel(member.name)}
        onChange={onToggleSelect}
        className="size-3.5 cursor-pointer accent-primary outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
    </td>
    <TeamsMemberIdentityCell member={member} labels={labels} />
    <td className="px-4 py-3 align-middle whitespace-nowrap">
      <select
        aria-label={labels.memberRoleSelectLabel(member.name)}
        value={member.role}
        onChange={(event) => onChangeRole(event.target.value)}
        className="box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        {roles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.label}
          </option>
        ))}
      </select>
    </td>
    <td className="px-4 py-3 align-middle whitespace-nowrap">
      <span className={settingsTeamsBadgeVariants({ tone: "muted" })}>{member.plan}</span>
    </td>
    <TeamsMemberUsageCell member={member} />
  </tr>
);

interface TeamsMembersTableProps {
  members: readonly SettingsTeamsMemberItem[];
  roles: readonly SettingsTeamsRoleOption[];
  selectedSet: ReadonlySet<string>;
  allSelected: boolean;
  labels: SettingsTeamsScreenLabels;
  onToggleSelectAll: () => void;
  onToggleSelectMember: (memberId: string) => void;
  onChangeMemberRole: (memberId: string, role: string) => void;
}

const TeamsMembersTable = (props: TeamsMembersTableProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="overflow-x-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border/50 bg-secondary/35 text-[11px] font-medium text-muted-foreground">
          <th className="w-10 px-4 py-2">
            <input
              type="checkbox"
              checked={props.allSelected}
              aria-label={props.labels.selectAllMembersLabel}
              onChange={props.onToggleSelectAll}
              className="size-3.5 cursor-pointer accent-primary outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
          </th>
          <th className="px-4 py-2 font-medium">{props.labels.memberColumnLabel}</th>
          <th className="px-4 py-2 font-medium">{props.labels.roleColumnLabel}</th>
          <th className="px-4 py-2 font-medium">{props.labels.planColumnLabel}</th>
          <th className="px-4 py-2 font-medium">{props.labels.usageColumnLabel}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border/50">
        {props.members.map((member) => (
          <TeamsMemberRow
            key={member.id}
            member={member}
            checked={props.selectedSet.has(member.id)}
            roles={props.roles}
            labels={props.labels}
            onToggleSelect={() => props.onToggleSelectMember(member.id)}
            onChangeRole={(role) => props.onChangeMemberRole(member.id, role)}
          />
        ))}
      </tbody>
    </table>
  </div>
);

interface SettingsTeamsMembersSectionProps {
  members: readonly SettingsTeamsMemberItem[];
  roles: readonly SettingsTeamsRoleOption[];
  searchQuery: string;
  roleFilter: string;
  selectedIds: readonly string[];
  bulkRole: string;
  exported: boolean;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onRoleFilterChange: (role: string) => void;
  onToggleSelectAll: () => void;
  onToggleSelectMember: (memberId: string) => void;
  onChangeMemberRole: (memberId: string, role: string) => void;
  onBulkRoleSelectChange: (role: string) => void;
  onApplyBulkRole: () => void;
  onBulkRemove: () => void;
  onClearSelection: () => void;
  onExportMembers: () => void;
  onOpenInvite: () => void;
}

const TeamsMembersSectionControls = (props: SettingsTeamsMembersSectionProps) => (
  <>
    <TeamsMembersToolbar
      searchQuery={props.searchQuery}
      roleFilter={props.roleFilter}
      roles={props.roles}
      exported={props.exported}
      labels={props.labels}
      onSearchChange={props.onSearchChange}
      onRoleFilterChange={props.onRoleFilterChange}
      onExportMembers={props.onExportMembers}
      onOpenInvite={props.onOpenInvite}
    />
    <TeamsBulkActionBar
      selectedCount={props.selectedIds.length}
      bulkRole={props.bulkRole}
      roles={props.roles}
      labels={props.labels}
      formatValue={props.formatValue}
      onBulkRoleSelectChange={props.onBulkRoleSelectChange}
      onApplyBulkRole={props.onApplyBulkRole}
      onBulkRemove={props.onBulkRemove}
      onClearSelection={props.onClearSelection}
    />
  </>
);

const SettingsTeamsMembersSection = (props: SettingsTeamsMembersSectionProps) => {
  const headingId = useId();
  const selectedSet = new Set(props.selectedIds);
  const allSelected =
    props.members.length > 0 && props.members.every((member) => selectedSet.has(member.id));

  return (
    <section
      aria-labelledby={headingId}
      data-slot="settings-teams-members-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <div className="flex flex-col gap-0.5">
        <h2 id={headingId} className="m-0 text-sm font-semibold text-foreground">
          {props.labels.membersSectionTitle}
        </h2>
        <p className="m-0 text-xs text-muted-foreground">
          {props.labels.membersSectionDescription}
        </p>
      </div>
      <div className={settingsTeamsCardClass}>
        <TeamsMembersSectionControls {...props} />
        {props.members.length === 0 ? (
          <div className="p-4">
            <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-4 text-center text-xs text-muted-foreground">
              {props.labels.membersEmptyFilter}
            </p>
          </div>
        ) : (
          <TeamsMembersTable
            members={props.members}
            roles={props.roles}
            selectedSet={selectedSet}
            allSelected={allSelected}
            labels={props.labels}
            onToggleSelectAll={props.onToggleSelectAll}
            onToggleSelectMember={props.onToggleSelectMember}
            onChangeMemberRole={props.onChangeMemberRole}
          />
        )}
      </div>
    </section>
  );
};
const TeamsCreateFormFields = ({
  name,
  description,
  labels,
  onNameChange,
  onDescriptionChange,
}: {
  name: string;
  description: string;
  labels: SettingsTeamsScreenLabels;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}) => {
  const nameId = useId();
  const descId = useId();

  return (
    <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label htmlFor={nameId} className="text-xs font-medium text-foreground">
          {labels.teamNameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          value={name}
          placeholder={labels.teamNamePlaceholder}
          onChange={(event) => onNameChange(event.target.value)}
          className={settingsTeamsInputClass}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={descId} className="text-xs font-medium text-foreground">
          {labels.teamDescriptionLabel}
        </label>
        <input
          id={descId}
          type="text"
          value={description}
          placeholder={labels.teamDescriptionPlaceholder}
          onChange={(event) => onDescriptionChange(event.target.value)}
          className={settingsTeamsInputClass}
        />
      </div>
    </div>
  );
};

const TeamsCreateForm = ({
  labels,
  onCancel,
  onSubmit,
}: {
  labels: SettingsTeamsScreenLabels;
  onCancel: () => void;
  onSubmit: (payload: SettingsTeamsCreateTeamPayload) => void;
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit({ name: trimmed, description: description.trim() || undefined });
    setName("");
    setDescription("");
  };

  return (
    <fieldset
      data-slot="settings-teams-create-form"
      className="m-0 flex flex-col gap-3 border-0 border-b border-border/50 bg-secondary/45 px-4 py-3.5"
    >
      <TeamsCreateFormFields
        name={name}
        description={description}
        labels={labels}
        onNameChange={setName}
        onDescriptionChange={setDescription}
      />
      <div className="flex items-center justify-end gap-2">
        <button type="button" onClick={onCancel} className={settingsTeamsSecondaryBtnClass}>
          {labels.cancelAction}
        </button>
        <button
          type="button"
          disabled={!name.trim()}
          data-slot="settings-teams-create-submit"
          onClick={handleSubmit}
          className={settingsTeamsPrimaryBtnClass}
        >
          {labels.submitCreateTeamAction}
        </button>
      </div>
    </fieldset>
  );
};

const TeamsGroupCard = ({
  team,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  team: SettingsTeamsGroupItem;
  selected: boolean;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="settings-teams-group-card"
    data-team-id={team.id}
    aria-pressed={selected}
    onClick={onSelect}
    className={settingsTeamsGroupCardVariants({ selected })}
  >
    <div className="flex w-full flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate text-xs font-medium text-foreground">{team.name}</span>
        {team.tag && (
          <span className={settingsTeamsBadgeVariants({ tone: "muted" })}>{team.tag}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1 font-mono font-medium text-foreground tabular-nums">
          <Users className="size-3 text-muted-foreground" aria-hidden="true" />
          {labels.teamMemberCount(formatSettingsTeamsNumber(team.memberCount, formatValue))}
        </span>
        {team.leadName && <span>{labels.teamLeadPrefix(team.leadName)}</span>}
        {team.monthlyQuotaLabel && (
          <span className="font-mono tabular-nums">{team.monthlyQuotaLabel}</span>
        )}
      </div>
    </div>
    {team.description && (
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{team.description}</p>
    )}
  </button>
);

const TeamsGroupsHeader = ({
  headingId,
  labels,
  onToggleCreate,
}: {
  headingId: string;
  labels: SettingsTeamsScreenLabels;
  onToggleCreate: () => void;
}) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 id={headingId} className="m-0 text-sm font-semibold text-foreground">
        {labels.teamsSectionTitle}
      </h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.teamsSectionDescription}</p>
    </div>
    <button
      type="button"
      data-slot="settings-teams-create-trigger"
      onClick={onToggleCreate}
      className={`${settingsTeamsSecondaryBtnClass} h-7 px-2.5`}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      {labels.createTeamAction}
    </button>
  </div>
);

interface SettingsTeamsGroupsSectionProps {
  teams: readonly SettingsTeamsGroupItem[];
  selectedTeamId: string;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
  onSelectTeam: (teamId: string) => void;
  onCreateTeam: (payload: SettingsTeamsCreateTeamPayload) => void;
}

const SettingsTeamsGroupsSection = (props: SettingsTeamsGroupsSectionProps) => {
  const headingId = useId();
  const [creating, setCreating] = useState(false);

  const handleCreate = (payload: SettingsTeamsCreateTeamPayload) => {
    props.onCreateTeam(payload);
    setCreating(false);
  };

  return (
    <section
      aria-labelledby={headingId}
      data-slot="settings-teams-groups-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <TeamsGroupsHeader
        headingId={headingId}
        labels={props.labels}
        onToggleCreate={() => setCreating((prev) => !prev)}
      />
      <div className={settingsTeamsCardClass}>
        {creating && (
          <TeamsCreateForm
            labels={props.labels}
            onCancel={() => setCreating(false)}
            onSubmit={handleCreate}
          />
        )}
        {props.teams.length === 0 ? (
          <div className="p-4">
            <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-4 text-center text-xs text-muted-foreground">
              {props.labels.teamsEmpty}
            </p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border/50">
            {props.teams.map((team) => (
              <TeamsGroupCard
                key={team.id}
                team={team}
                selected={team.id === props.selectedTeamId}
                labels={props.labels}
                formatValue={props.formatValue}
                onSelect={() => props.onSelectTeam(team.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
interface SettingsTeamsInviteDialogProps {
  open: boolean;
  roles: readonly SettingsTeamsRoleOption[];
  teams: readonly SettingsTeamsGroupItem[];
  labels: SettingsTeamsScreenLabels;
  onClose: () => void;
  onSubmit: (payload: SettingsTeamsInvitePayload) => void;
}

interface InviteRoleTeamSelectsProps {
  role: string;
  teamId: string;
  roles: readonly SettingsTeamsRoleOption[];
  teams: readonly SettingsTeamsGroupItem[];
  labels: SettingsTeamsScreenLabels;
  onRoleChange: (value: string) => void;
  onTeamChange: (value: string) => void;
}

const InviteRoleTeamSelects = (props: InviteRoleTeamSelectsProps) => {
  const roleId = useId();
  const teamSelectId = useId();

  return (
    <div className="grid grid-cols-1 gap-2.5 @[480px]:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label htmlFor={roleId} className="text-xs font-medium text-foreground">
          {props.labels.inviteRoleLabel}
        </label>
        <select
          id={roleId}
          value={props.role}
          onChange={(event) => props.onRoleChange(event.target.value)}
          className={settingsTeamsSelectClass}
        >
          {props.roles.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={teamSelectId} className="text-xs font-medium text-foreground">
          {props.labels.inviteTeamLabel}
        </label>
        <select
          id={teamSelectId}
          value={props.teamId}
          onChange={(event) => props.onTeamChange(event.target.value)}
          className={settingsTeamsSelectClass}
        >
          <option value="">{props.labels.inviteNoTeamOption}</option>
          {props.teams.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

const InviteDialogHeader = ({
  titleId,
  labels,
  onClose,
}: {
  titleId: string;
  labels: SettingsTeamsScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex items-center gap-2">
      <UserPlus className="size-4 shrink-0 text-foreground" aria-hidden="true" />
      <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
        {labels.inviteDialogTitle}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.cancelAction}
      onClick={onClose}
      className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  </div>
);

const InviteEmailField = ({
  email,
  error,
  labels,
  onEmailChange,
}: {
  email: string;
  error: string;
  labels: SettingsTeamsScreenLabels;
  onEmailChange: (value: string) => void;
}) => {
  const emailId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={emailId} className="text-xs font-medium text-foreground">
        {labels.inviteEmailLabel}
      </label>
      <input
        id={emailId}
        type="email"
        value={email}
        placeholder={labels.inviteEmailPlaceholder}
        onChange={(event) => onEmailChange(event.target.value)}
        className={settingsTeamsInputClass}
      />
      {error && (
        <p role="alert" className="m-0 text-[11px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

const InviteDialogFooter = ({
  labels,
  onClose,
  onSubmit,
}: {
  labels: SettingsTeamsScreenLabels;
  onClose: () => void;
  onSubmit: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button type="button" onClick={onClose} className={settingsTeamsSecondaryBtnClass}>
      {labels.cancelAction}
    </button>
    <button
      type="button"
      data-slot="settings-teams-invite-submit"
      onClick={onSubmit}
      className={settingsTeamsPrimaryBtnClass}
    >
      {labels.inviteSubmitAction}
    </button>
  </div>
);

const useInviteFormState = (
  defaultRole: string,
  invalidEmailError: string,
  onSubmit: (payload: SettingsTeamsInvitePayload) => void,
) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(defaultRole);
  const [teamId, setTeamId] = useState("");
  const [error, setError] = useState("");

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (error) setError("");
  };
  const handleSubmit = () => {
    if (!isValidSettingsTeamsEmail(email)) {
      setError(invalidEmailError);
      return;
    }
    onSubmit({ email: email.trim(), role, teamId: teamId || undefined });
    setEmail("");
    setTeamId("");
    setError("");
  };

  return { email, role, teamId, error, setRole, setTeamId, handleEmailChange, handleSubmit };
};

const SettingsTeamsInviteDialog = (props: SettingsTeamsInviteDialogProps) => {
  const titleId = useId();
  const form = useInviteFormState(
    props.roles[2]?.id ?? props.roles[0]?.id ?? "member",
    props.labels.inviteInvalidEmailError,
    props.onSubmit,
  );
  if (!props.open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="settings-teams-invite-dialog"
        className="static m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
        <InviteDialogHeader titleId={titleId} labels={props.labels} onClose={props.onClose} />
        <p className="m-0 rounded-[10px] bg-secondary/45 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          {props.labels.inviteDialogDescription}
        </p>
        <InviteEmailField
          email={form.email}
          error={form.error}
          labels={props.labels}
          onEmailChange={form.handleEmailChange}
        />
        <InviteRoleTeamSelects
          role={form.role}
          teamId={form.teamId}
          roles={props.roles}
          teams={props.teams}
          labels={props.labels}
          onRoleChange={form.setRole}
          onTeamChange={form.setTeamId}
        />
        <InviteDialogFooter
          labels={props.labels}
          onClose={props.onClose}
          onSubmit={form.handleSubmit}
        />
      </dialog>
    </div>
  );
};
const TeamsMembersBlock = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsTeamsState>;
  formatValue?: (value: number) => string;
}) => (
  <SettingsTeamsMembersSection
    members={state.filteredMembers}
    roles={state.roles}
    searchQuery={state.filters.searchQuery}
    roleFilter={state.filters.roleFilter}
    selectedIds={state.interactive.activeSelectedIds}
    bulkRole={state.interactive.bulkRole}
    exported={state.interactive.exported}
    labels={state.labels}
    formatValue={formatValue}
    onSearchChange={state.filters.setSearchQuery}
    onRoleFilterChange={state.filters.setRoleFilter}
    onToggleSelectAll={state.interactive.toggleSelectAll}
    onToggleSelectMember={state.interactive.toggleSelectMember}
    onChangeMemberRole={state.memberCollection.changeRole}
    onBulkRoleSelectChange={state.interactive.setBulkRole}
    onApplyBulkRole={state.interactive.applyBulkRole}
    onBulkRemove={state.interactive.applyBulkRemove}
    onClearSelection={state.interactive.clearSelection}
    onExportMembers={state.interactive.exportMembers}
    onOpenInvite={() => state.interactive.setInviteOpen(true)}
  />
);

const SettingsTeamsMainBody = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsTeamsState>;
  formatValue?: (value: number) => string;
}) => {
  const showMembers = state.filters.activeTab === "all" || state.filters.activeTab === "members";
  const showTeams = state.filters.activeTab === "all" || state.filters.activeTab === "teams";

  return (
    <>
      <SettingsTeamsSeatsCard
        seatSummary={state.model.seatSummary}
        usedOverride={state.usedSeats}
        pendingOverride={state.pendingInvites}
        labels={state.labels}
        formatValue={formatValue}
      />
      {showMembers && <TeamsMembersBlock state={state} formatValue={formatValue} />}
      {showTeams && (
        <SettingsTeamsGroupsSection
          teams={state.teams}
          selectedTeamId={state.filters.selectedTeamId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectTeam={state.filters.setSelectedTeamId}
          onCreateTeam={state.createTeam}
        />
      )}
    </>
  );
};

const SettingsTeamsContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsTeamsState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsTeamsSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.filters.activeSection}
      labels={state.labels}
      onSelectSection={state.filters.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsTeamsScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-6 py-8">
        <SettingsTeamsHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          activeTab={state.filters.activeTab}
          labels={state.labels}
          onTabChange={state.filters.setActiveTab}
        />
        <SettingsTeamsMainBody state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

const TeamsScreenRoot = <TSource,>({
  props,
  state,
  domProps,
  inShell,
}: {
  props: SettingsTeamsScreenProps<TSource>;
  state: ReturnType<typeof useSettingsTeamsState>;
  domProps: ReturnType<typeof stripSettingsTeamsProps>;
  inShell: boolean;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="settings-teams-screen"
    className={cn(settingsTeamsRootVariants({ inShell }), !inShell && props.className)}
    style={inShell ? undefined : props.style}
  >
    <DataState
      status={state.resolvedStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={state.labels}
      className="flex min-h-0 flex-1 flex-col"
    >
      <SettingsTeamsContent state={state} formatValue={props.formatValue} />
    </DataState>
    <SettingsTeamsInviteDialog
      open={state.interactive.inviteOpen}
      roles={state.roles}
      teams={state.teams}
      labels={state.labels}
      onClose={() => state.interactive.setInviteOpen(false)}
      onSubmit={state.submitInvite}
    />
  </div>
);

export const SettingsTeamsScreen = <TSource = SettingsTeamsScreenData,>(
  props: SettingsTeamsScreenProps<TSource>,
) => {
  const state = useSettingsTeamsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsTeamsProps(props);
  const screenNode = (
    <TeamsScreenRoot props={props} state={state} domProps={domProps} inShell={inShell} />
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
