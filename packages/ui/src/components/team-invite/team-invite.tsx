"use client";

/**
 * TeamInvite：工作区成员邀请管理流，发送邀请后顶部插入待接受行并在对方同意后点亮头像与身份切换。
 */
import { UxElement } from "../ux-element/index.js";
import { TEAM_INVITE_SPEC } from "./team-invite.data.js";
import type { TeamInviteProps } from "./team-invite.types.js";

export const TeamInvite = (props: TeamInviteProps) => (
  <UxElement spec={TEAM_INVITE_SPEC} {...props} />
);
