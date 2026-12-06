"use client";

/**
 * SocialSignInStack：等宽堆叠的第三方快捷登录按钮组，点击任一项后其余折叠退后并展示已连接状态。
 */
import { UxElement } from "../ux-element/index.js";
import { SOCIAL_SIGN_IN_STACK_SPEC } from "./social-sign-in-stack.data.js";
import type { SocialSignInStackProps } from "./social-sign-in-stack.types.js";

export const SocialSignInStack = (props: SocialSignInStackProps) => (
  <UxElement spec={SOCIAL_SIGN_IN_STACK_SPEC} {...props} />
);
