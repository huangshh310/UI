"use client";

/**
 * 示例：data 直接传入后端原始响应，adapter 转换为 TeamMemberItem[]；同时演示 labels 覆盖。
 */
import { TeamMembersBlock } from "@matt-ui/ui";
import { toTeamMembers, WORKSPACE_ROLES, WORKSPACE_USERS_RESPONSE } from "./data";

export default function TeamMembersBlockAdapterDemo() {
  return (
    <TeamMembersBlock
      data={WORKSPACE_USERS_RESPONSE}
      adapter={toTeamMembers}
      roles={WORKSPACE_ROLES}
      title="Workspace members"
      labels={{
        memberCount: (count) => `${count} members`,
        search: "Search members",
        searchPlaceholder: "Filter by name or email…",
        roleFilter: "Filter by role",
        allRoles: "All",
        noResults: "No matching members",
        noResultsDescription: "Clear the search or pick another role.",
        resetFilters: "Reset filters",
        online: "Online",
        busy: "Away",
        offline: "Offline",
      }}
    />
  );
}
