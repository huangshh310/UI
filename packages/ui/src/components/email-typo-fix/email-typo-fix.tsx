"use client";

/**
 * EmailTypoFix：输入符号即展开常见邮箱后缀快捷标签，出现拼写错误时弹出纠错建议并支持一键修正。
 */
import { UxElement } from "../ux-element/index.js";
import { EMAIL_TYPO_FIX_SPEC } from "./email-typo-fix.data.js";
import type { EmailTypoFixProps } from "./email-typo-fix.types.js";

export const EmailTypoFix = (props: EmailTypoFixProps) => (
  <UxElement spec={EMAIL_TYPO_FIX_SPEC} {...props} />
);
