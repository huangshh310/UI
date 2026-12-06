"use client";

/**
 * SocialLoginButtons：选择第三方登录方式后其余按钮收起折叠，连接完成展示已绑定账号并支持切换重试。
 */
import { UxElement } from "../ux-element/index.js";
import { SOCIAL_LOGIN_BUTTONS_SPEC } from "./social-login-buttons.data.js";
import type { SocialLoginButtonsProps } from "./social-login-buttons.types.js";

export const SocialLoginButtons = (props: SocialLoginButtonsProps) => (
  <UxElement spec={SOCIAL_LOGIN_BUTTONS_SPEC} {...props} />
);
