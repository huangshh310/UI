"use client";

/**
 * SodaCan：支持横向拖拽旋转的 3D 圆柱饮料罐，可切换多种口味贴图并在拉环开启时冒出气泡。
 */
import { UxElement } from "../ux-element/index.js";
import { SODA_CAN_SPEC } from "./soda-can.data.js";
import type { SodaCanProps } from "./soda-can.types.js";

export const SodaCan = (props: SodaCanProps) => <UxElement spec={SODA_CAN_SPEC} {...props} />;
