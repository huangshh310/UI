"use client";

/**
 * ForgotPasswordCountdown：账号因多次输错锁定后呈现倒计时缩减圆环，时间归零时锁扣弹开并支持先行发送重置邮件。
 */
import { UxElement } from "../ux-element/index.js";
import { FORGOT_PASSWORD_COUNTDOWN_SPEC } from "./forgot-password-countdown.data.js";
import type { ForgotPasswordCountdownProps } from "./forgot-password-countdown.types.js";

export const ForgotPasswordCountdown = (props: ForgotPasswordCountdownProps) => (
  <UxElement spec={FORGOT_PASSWORD_COUNTDOWN_SPEC} {...props} />
);
