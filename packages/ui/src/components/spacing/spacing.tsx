"use client";

/**
 * Spacing：可视化调节两个元素间距的标尺工具，拖动滑块时标注线与像素数值实时联动更新。
 */
import { UxElement } from "../ux-element/index.js";
import { SPACING_SPEC } from "./spacing.data.js";
import type { SpacingProps } from "./spacing.types.js";

export const Spacing = (props: SpacingProps) => <UxElement spec={SPACING_SPEC} {...props} />;
