"use client";

/**
 * GoogleSignInButton：随场景明暗切换外观的第三方账号登录按钮，点击后图标化为四色旋转圆环并依次完成连接提示。
 */
import { UxElement } from "../ux-element/index.js";
import { GOOGLE_SIGN_IN_BUTTON_SPEC } from "./google-sign-in-button.data.js";
import type { GoogleSignInButtonProps } from "./google-sign-in-button.types.js";

export const GoogleSignInButton = (props: GoogleSignInButtonProps) => (
  <UxElement spec={GOOGLE_SIGN_IN_BUTTON_SPEC} {...props} />
);
