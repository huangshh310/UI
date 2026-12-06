"use client";

/**
 * ProfileFollowCard：个人资料关注卡片点击关注后转为已关注状态并滚动变更数字，下方列表同步切换为相似用户推荐。
 */
import { UxElement } from "../ux-element/index.js";
import { PROFILE_FOLLOW_CARD_SPEC } from "./profile-follow-card.data.js";
import type { ProfileFollowCardProps } from "./profile-follow-card.types.js";

export const ProfileFollowCard = (props: ProfileFollowCardProps) => (
  <UxElement spec={PROFILE_FOLLOW_CARD_SPEC} {...props} />
);
