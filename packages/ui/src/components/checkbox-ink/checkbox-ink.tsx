"use client";

/**
 * CheckboxInk：点击待办项后圆圈填色、手绘对勾并自左向右划出删除线，全部完成时顶部进度环变对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { CHECKBOX_INK_SPEC } from "./checkbox-ink.data.js";
import type { CheckboxInkProps } from "./checkbox-ink.types.js";

export const CheckboxInk = (props: CheckboxInkProps) => (
  <UxElement spec={CHECKBOX_INK_SPEC} {...props} />
);
