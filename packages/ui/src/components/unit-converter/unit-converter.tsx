"use client";

/**
 * UnitConverter：支持双向实时联动换算的长度单位转换器，修改任一侧数值或切换计量单位后另一侧立即更新。
 */
import { UxElement } from "../ux-element/index.js";
import { UNIT_CONVERTER_SPEC } from "./unit-converter.data.js";
import type { UnitConverterProps } from "./unit-converter.types.js";

export const UnitConverter = (props: UnitConverterProps) => (
  <UxElement spec={UNIT_CONVERTER_SPEC} {...props} />
);
