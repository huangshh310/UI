"use client";

/**
 * SecretTextMask：光标透视隐藏文字遮罩随鼠标移动圆形视窗显露反色语句，快速移动产生拉伸拖影，点击可全屏显露全句。
 */
import { UxElement } from "../ux-element/index.js";
import { SECRET_TEXT_MASK_SPEC } from "./secret-text-mask.data.js";
import type { SecretTextMaskProps } from "./secret-text-mask.types.js";

export const SecretTextMask = (props: SecretTextMaskProps) => (
  <UxElement spec={SECRET_TEXT_MASK_SPEC} {...props} />
);
