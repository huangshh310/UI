"use client";

/**
 * EmailVerificationCode：六位方框验证码输入组件，支持自动跳转与整段粘贴，错误时震动清空，正确则聚合打勾。
 */
import { UxElement } from "../ux-element/index.js";
import { EMAIL_VERIFICATION_CODE_SPEC } from "./email-verification-code.data.js";
import type { EmailVerificationCodeProps } from "./email-verification-code.types.js";

export const EmailVerificationCode = (props: EmailVerificationCodeProps) => (
  <UxElement spec={EMAIL_VERIFICATION_CODE_SPEC} {...props} />
);
