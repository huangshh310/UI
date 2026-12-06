"use client";

/**
 * Snapping：拖动图形靠近画布中心时自动出现参考线并吸附对齐，按回车键可直接居中。
 */
import { UxElement } from "../ux-element/index.js";
import { SNAPPING_SPEC } from "./snapping.data.js";
import type { SnappingProps } from "./snapping.types.js";

export const Snapping = (props: SnappingProps) => <UxElement spec={SNAPPING_SPEC} {...props} />;
