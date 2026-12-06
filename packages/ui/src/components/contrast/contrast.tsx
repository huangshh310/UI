"use client";

/**
 * Contrast：实时计算前景色与背景色对比度的无障碍检测器，输入色值即可预览效果并判断是否达标。
 */
import { UxElement } from "../ux-element/index.js";
import { CONTRAST_SPEC } from "./contrast.data.js";
import type { ContrastProps } from "./contrast.types.js";

export const Contrast = (props: ContrastProps) => <UxElement spec={CONTRAST_SPEC} {...props} />;
