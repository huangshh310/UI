"use client";

/**
 * PasskeyMagicLink：Passkey 登录按钮点击后变形为正方形识别区并逐条绘制指纹纹路，扫描光束掠过后转为验证对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { PASSKEY_MAGIC_LINK_SPEC } from "./passkey-magic-link.data.js";
import type { PasskeyMagicLinkProps } from "./passkey-magic-link.types.js";

export const PasskeyMagicLink = (props: PasskeyMagicLinkProps) => (
  <UxElement spec={PASSKEY_MAGIC_LINK_SPEC} {...props} />
);
