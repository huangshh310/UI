"use client";

/**
 * LoginCardFeedback：带重试次数反馈的登录卡片，输错密码时卡片摇头并提示剩余次数，验证通过则进入欢迎界面。
 */
import { UxElement } from "../ux-element/index.js";
import { LOGIN_CARD_FEEDBACK_SPEC } from "./login-card-feedback.data.js";
import type { LoginCardFeedbackProps } from "./login-card-feedback.types.js";

export const LoginCardFeedback = (props: LoginCardFeedbackProps) => (
  <UxElement spec={LOGIN_CARD_FEEDBACK_SPEC} {...props} />
);
