"use client";

/**
 * AvatarStackJoin：带动态增长人群头像堆叠的活动报名卡，悬停可扇形展开姓名并在报名后插入你的头像。
 */
import { UxElement } from "../ux-element/index.js";
import { AVATAR_STACK_JOIN_SPEC } from "./avatar-stack-join.data.js";
import type { AvatarStackJoinProps } from "./avatar-stack-join.types.js";

export const AvatarStackJoin = (props: AvatarStackJoinProps) => (
  <UxElement spec={AVATAR_STACK_JOIN_SPEC} {...props} />
);
