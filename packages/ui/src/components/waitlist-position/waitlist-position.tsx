"use client";

/**
 * WaitlistPosition：填写邮箱加入内测候补后卡片翻转公布当前排位，每成功邀请一位好友即可前移一百名并滑移圆点。
 */
import { UxElement } from "../ux-element/index.js";
import { WAITLIST_POSITION_SPEC } from "./waitlist-position.data.js";
import type { WaitlistPositionProps } from "./waitlist-position.types.js";

export const WaitlistPosition = (props: WaitlistPositionProps) => (
  <UxElement spec={WAITLIST_POSITION_SPEC} {...props} />
);
