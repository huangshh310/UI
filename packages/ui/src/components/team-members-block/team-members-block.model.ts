/**
 * TeamMembersBlock 的默认文案、受控状态与派生数据。
 */
import { useMemo, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  TeamMemberItem,
  TeamMembersBlockLabels,
  TeamRoleOption,
} from "./team-members-block.types.js";

export const DEFAULT_TEAM_MEMBERS_BLOCK_LABELS: TeamMembersBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无团队成员",
  title: "团队成员与权限",
  memberCount: (count) => `${count} 人`,
  seatCount: (count, max) => `${count} / ${max} 席`,
  invite: "邀请成员",
  seatsFull: "席位已满",
  search: "搜索团队成员",
  searchPlaceholder: "按姓名或邮箱筛选…",
  roleFilter: "按角色筛选",
  allRoles: "全部",
  changeRole: (name) => `切换 ${name} 的角色`,
  remove: (name) => `移除 ${name}`,
  noResults: "没有匹配的团队成员",
  noResultsDescription: "尝试清空搜索条件或切换角色筛选。",
  resetFilters: "重置筛选",
  online: "在线",
  busy: "专注中",
  offline: "离线",
  inviteTitle: "邀请新成员",
  inviteDescription: "填写成员信息并选择默认角色。",
  inviteName: "成员姓名",
  inviteNamePlaceholder: "请输入姓名",
  inviteEmail: "成员邮箱",
  inviteEmailPlaceholder: "name@example.com",
  inviteRole: "默认角色",
  inviteCancel: "取消",
  inviteSubmit: "发送邀请",
  duplicateEmail: "该邮箱已在团队成员列表中",
};

/** 受控值优先，未受控时回退到内部状态；每次变化都回调 */
export const useControllable = <T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] => {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const setValue = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, setValue];
};

export const filterMembers = (
  members: TeamMemberItem[],
  query: string,
  roleFilter: string | null,
) => {
  const keyword = query.trim().toLowerCase();
  return members.filter(
    (m) =>
      (roleFilter === null || m.role === roleFilter) &&
      (!keyword ||
        m.name.toLowerCase().includes(keyword) ||
        m.email.toLowerCase().includes(keyword)),
  );
};

export const countRoles = (members: TeamMemberItem[]) => {
  const counts = new Map<string, number>();
  for (const m of members) counts.set(m.role, (counts.get(m.role) ?? 0) + 1);
  return counts;
};

/** 成员数据的派生集合：可见成员、角色计数与已存在邮箱 */
export const useMemberDerived = (
  members: TeamMemberItem[],
  query: string,
  roleFilter: string | null,
  roles: TeamRoleOption[] | undefined,
) => {
  const visible = useMemo(
    () => filterMembers(members, query, roleFilter),
    [members, query, roleFilter],
  );
  const roleCounts = useMemo(() => countRoles(members), [members]);
  // 未提供 roles 时按成员数据中出现的顺序推导角色选项
  const roleOptions = useMemo<TeamRoleOption[]>(
    () =>
      roles ??
      Array.from(new Set(members.map((m) => m.role)), (value) => ({ value, label: value })),
    [roles, members],
  );
  const existingEmails = useMemo(
    () => new Set(members.map((m) => m.email.toLowerCase())),
    [members],
  );
  return { visible, roleCounts, roleOptions, existingEmails };
};
