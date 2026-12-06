"use client";

/**
 * CheckboxRadioSwitch：经过细腻物理调校的复选框、单选框与滑动开关组合，按压拉伸与弹性回位手感流畅自然。
 */
import { UxElement } from "../ux-element/index.js";
import { CHECKBOX_RADIO_SWITCH_SPEC } from "./checkbox-radio-switch.data.js";
import type { CheckboxRadioSwitchProps } from "./checkbox-radio-switch.types.js";

export const CheckboxRadioSwitch = (props: CheckboxRadioSwitchProps) => (
  <UxElement spec={CHECKBOX_RADIO_SWITCH_SPEC} {...props} />
);
