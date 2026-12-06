"use client";

/**
 * InvitePeople：团队成员邀请卡片，输入邮箱生成首字母头像标签，发送后头像依次飞入顶部成员堆叠并打勾确认。
 */
import { UxElement } from "../ux-element/index.js";
import { INVITE_PEOPLE_SPEC } from "./invite-people.data.js";
import type { InvitePeopleProps } from "./invite-people.types.js";

export const InvitePeople = (props: InvitePeopleProps) => (
  <UxElement spec={INVITE_PEOPLE_SPEC} {...props} />
);
