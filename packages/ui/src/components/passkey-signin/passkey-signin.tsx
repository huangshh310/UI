"use client";

/**
 * PasskeySignin：一键 Passkey 登录卡片点击后弹出底部设备校验抽屉，指纹逐圈点亮完成验证并跳转至欢迎页。
 */
import { UxElement } from "../ux-element/index.js";
import { PASSKEY_SIGNIN_SPEC } from "./passkey-signin.data.js";
import type { PasskeySigninProps } from "./passkey-signin.types.js";

export const PasskeySignin = (props: PasskeySigninProps) => (
  <UxElement spec={PASSKEY_SIGNIN_SPEC} {...props} />
);
