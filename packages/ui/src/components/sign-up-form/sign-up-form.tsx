"use client";

/**
 * SignUpForm：聚焦密码校验的注册表单，随输入推进四段强度条并在满足全部规则后激活提交按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { SIGN_UP_FORM_SPEC } from "./sign-up-form.data.js";
import type { SignUpFormProps } from "./sign-up-form.types.js";

export const SignUpForm = (props: SignUpFormProps) => (
  <UxElement spec={SIGN_UP_FORM_SPEC} {...props} />
);
