/**
 * TeamMembersBlock 的样式常量：成员在线状态圆点颜色。
 */
import type { TeamMemberStatus } from "./team-members-block.types.js";

export const TEAM_STATUS_DOT_CLASS: Record<TeamMemberStatus, string> = {
  online: "bg-success",
  busy: "bg-warning",
  offline: "bg-muted-foreground/45",
};
