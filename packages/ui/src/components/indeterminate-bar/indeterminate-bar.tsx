"use client";

/**
 * IndeterminateBar：从不确定排队状态平滑过渡为真实进度的构建条，日志逐行变绿打勾并同步切换状态徽章配色。
 */
import { UxElement } from "../ux-element/index.js";
import { INDETERMINATE_BAR_SPEC } from "./indeterminate-bar.data.js";
import type { IndeterminateBarProps } from "./indeterminate-bar.types.js";

export const IndeterminateBar = (props: IndeterminateBarProps) => (
  <UxElement spec={INDETERMINATE_BAR_SPEC} {...props} />
);
