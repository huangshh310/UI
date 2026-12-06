"use client";

/**
 * BlendMode：双色圆环重叠区域混合模式对比器，点击按钮即可在六种常见混合模式间循环切换预览。
 */
import { UxElement } from "../ux-element/index.js";
import { BLEND_MODE_SPEC } from "./blend-mode.data.js";
import type { BlendModeProps } from "./blend-mode.types.js";

export const BlendMode = (props: BlendModeProps) => <UxElement spec={BLEND_MODE_SPEC} {...props} />;
