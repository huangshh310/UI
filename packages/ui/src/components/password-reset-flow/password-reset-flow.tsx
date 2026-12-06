"use client";

/**
 * PasswordResetFlow：密码重置流程在提交邮箱后发射纸飞机并转入查收邮件界面，倒计时圆环走完后才解锁重发按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { PASSWORD_RESET_FLOW_SPEC } from "./password-reset-flow.data.js";
import type { PasswordResetFlowProps } from "./password-reset-flow.types.js";

export const PasswordResetFlow = (props: PasswordResetFlowProps) => (
  <UxElement spec={PASSWORD_RESET_FLOW_SPEC} {...props} />
);
