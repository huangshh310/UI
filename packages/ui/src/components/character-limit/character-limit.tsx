"use client";

/**
 * CharacterLimit：限长四十字符的简介输入卡片，超限时圆环变红抖动、溢出文本标红并锁定保存按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { CHARACTER_LIMIT_SPEC } from "./character-limit.data.js";
import type { CharacterLimitProps } from "./character-limit.types.js";

export const CharacterLimit = (props: CharacterLimitProps) => (
  <UxElement spec={CHARACTER_LIMIT_SPEC} {...props} />
);
