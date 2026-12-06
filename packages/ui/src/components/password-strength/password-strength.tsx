"use client";

/**
 * PasswordStrength：密码强度检测框随输入实时填充四段式红绿进度条并逐项点亮校验规则，支持点击图标切换明文。
 */
import { UxElement } from "../ux-element/index.js";
import { PASSWORD_STRENGTH_SPEC } from "./password-strength.data.js";
import type { PasswordStrengthProps } from "./password-strength.types.js";

export const PasswordStrength = (props: PasswordStrengthProps) => (
  <UxElement spec={PASSWORD_STRENGTH_SPEC} {...props} />
);
