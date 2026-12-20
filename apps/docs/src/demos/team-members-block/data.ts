/**
 * TeamMembersBlock 示例数据。正式组件不内置任何成员数据，这里的数据只服务于展示站示例。
 */
import type { TeamMemberItem, TeamRoleOption } from "@matt-ui/ui";

export const TEAM_ROLES: TeamRoleOption[] = [
  { value: "admin", label: "管理员", badge: "soft" },
  { value: "developer", label: "开发" },
  { value: "designer", label: "设计", badge: "outline" },
];

export const TEAM_MEMBERS: TeamMemberItem[] = [
  { id: "m1", name: "林知远", email: "lin@matt.dev", role: "admin", status: "online" },
  { id: "m2", name: "周宁", email: "zhou@matt.dev", role: "developer", status: "online" },
  { id: "m3", name: "陈屿", email: "chen@matt.dev", role: "designer", status: "busy" },
  { id: "m4", name: "许澄", email: "xu@matt.dev", role: "developer", status: "offline" },
];

export const DESIGN_TEAM: TeamMemberItem[] = [
  { id: "d1", name: "顾川", email: "gu@studio.dev", role: "admin", status: "online" },
  { id: "d2", name: "苏叶", email: "su@studio.dev", role: "designer", status: "busy" },
];

/** 后端原始结构：字段命名由你的接口决定 */
export interface WorkspaceUsersResponse {
  users: {
    uid: string;
    display_name: string;
    mail: string;
    permission: "owner" | "editor";
    presence: "active" | "away" | "inactive";
  }[];
}

export const WORKSPACE_USERS_RESPONSE: WorkspaceUsersResponse = {
  users: [
    {
      uid: "u-01",
      display_name: "Mia Chen",
      mail: "mia@acme.io",
      permission: "owner",
      presence: "active",
    },
    {
      uid: "u-02",
      display_name: "Leo Park",
      mail: "leo@acme.io",
      permission: "editor",
      presence: "away",
    },
    {
      uid: "u-03",
      display_name: "Ivy Ross",
      mail: "ivy@acme.io",
      permission: "editor",
      presence: "inactive",
    },
  ],
};

const PRESENCE_TO_STATUS = { active: "online", away: "busy", inactive: "offline" } as const;

export const toTeamMembers = (res: WorkspaceUsersResponse): TeamMemberItem[] =>
  res.users.map((user) => ({
    id: user.uid,
    name: user.display_name,
    email: user.mail,
    role: user.permission,
    status: PRESENCE_TO_STATUS[user.presence],
  }));

export const WORKSPACE_ROLES: TeamRoleOption[] = [
  { value: "owner", label: "Owner", badge: "soft" },
  { value: "editor", label: "Editor" },
];
