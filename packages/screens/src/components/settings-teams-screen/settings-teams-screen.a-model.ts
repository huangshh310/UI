import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  SettingsTeamsMemberItem,
  SettingsTeamsMemberStatus,
  SettingsTeamsNavSection,
  SettingsTeamsRoleOption,
  SettingsTeamsScreenBaseProps,
  SettingsTeamsScreenData,
  SettingsTeamsScreenLabels,
  SettingsTeamsSeatTone,
} from "./settings-teams-screen.types.js";

export const DEFAULT_SETTINGS_TEAMS_LABELS: SettingsTeamsScreenLabels = {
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

export const resolveSettingsTeamsInitialSection = (
  preferred: string | undefined,
  model: SettingsTeamsScreenData,
): string => preferred ?? model.activeSettingsSection ?? model.settingsSections?.[0]?.id ?? "";

export const resolveSettingsTeamsInitialTeam = (
  preferred: string | undefined,
  model: SettingsTeamsScreenData,
): string => preferred ?? model.teams?.[0]?.id ?? "";

export const isSettingsTeamsDataEmpty = (data?: SettingsTeamsScreenData): boolean => {
  if (!data) return true;
  const hasMembers = Boolean(data.members && data.members.length > 0);
  const hasTeams = Boolean(data.teams && data.teams.length > 0);
  return !hasMembers && !hasTeams && !data.seatSummary;
};

export const resolveSettingsTeamsRoles = (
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

export const formatSettingsTeamsNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const computeSettingsTeamsPercent = (used: number, total: number): number => {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((used / total) * 100)));
};

export const resolveSettingsTeamsSeatTone = (percent: number): SettingsTeamsSeatTone => {
  if (percent >= 95) return "destructive";
  if (percent >= 80) return "warning";
  return "default";
};

export const resolveSettingsTeamsMemberStatusTone = (
  status: SettingsTeamsMemberStatus | undefined,
): "success" | "warning" | "destructive" | "muted" => {
  if (status === "invited") return "warning";
  if (status === "suspended") return "destructive";
  if (status === "active") return "success";
  return "muted";
};

export const resolveSettingsTeamsMemberStatusLabel = (
  status: SettingsTeamsMemberStatus | undefined,
  labels: SettingsTeamsScreenLabels,
): string => {
  if (status === "invited") return labels.memberStatusInvited;
  if (status === "suspended") return labels.memberStatusSuspended;
  return labels.memberStatusActive;
};

export const filterSettingsTeamsMembers = (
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

export const isValidSettingsTeamsEmail = (value: string): boolean => {
  const trimmed = value.trim();
  if (trimmed.length < 5 || trimmed.length > 254 || trimmed.includes(" ")) return false;
  const parts = trimmed.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  return Boolean(
    local && domain && domain.includes(".") && !domain.startsWith(".") && !domain.endsWith("."),
  );
};

export interface SettingsTeamsNavGroup {
  group: string;
  items: readonly SettingsTeamsNavSection[];
}

export const groupSettingsTeamsSections = (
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

export const useSettingsTeamsControlledState = <T>(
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

export const stripSettingsTeamsProps = (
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
