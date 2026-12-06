"use client";

/**
 * CardFormat：银行卡号实时四位分组格式化输入框，输入数字时自动识别发卡组织并同步渲染卡面预览。
 */
import { UxElement } from "../ux-element/index.js";
import { CARD_FORMAT_SPEC } from "./card-format.data.js";
import type { CardFormatProps } from "./card-format.types.js";

export const CardFormat = (props: CardFormatProps) => (
  <UxElement spec={CARD_FORMAT_SPEC} {...props} />
);
