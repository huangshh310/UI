"use client";

/**
 * 示例：紧凑只读成员列表，未提供动作回调时不渲染邀请、改角色与移除入口。
 */
import { TeamMembersBlock } from "@matt-ui/ui";
import { DESIGN_TEAM, TEAM_ROLES } from "./data";

export default function TeamMembersBlockCompactDemo() {
  return (
    <TeamMembersBlock
      data={DESIGN_TEAM}
      roles={TEAM_ROLES}
      title="设计系统核心小组"
      description="紧凑行高的只读模式，适合内嵌在项目侧栏或子空间权限页。"
      variant="subtle"
      compact
      maxSeats={6}
    />
  );
}
