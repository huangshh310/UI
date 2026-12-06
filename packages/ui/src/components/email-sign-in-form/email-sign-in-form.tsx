"use client";

/**
 * EmailSignInForm：带浮动标签与密码显隐眨眼的邮箱登录表单，输错时震动提示，通过则收缩为完成对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { EMAIL_SIGN_IN_FORM_SPEC } from "./email-sign-in-form.data.js";
import type { EmailSignInFormProps } from "./email-sign-in-form.types.js";

export const EmailSignInForm = (props: EmailSignInFormProps) => (
  <UxElement spec={EMAIL_SIGN_IN_FORM_SPEC} {...props} />
);
