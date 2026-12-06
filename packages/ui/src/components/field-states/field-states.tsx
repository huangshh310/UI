"use client";

/**
 * FieldStates：单一邮箱输入框完整演绎聚焦发光、格式错误震动提示以及输入正确后打勾的交互反馈。
 */
import { UxElement } from "../ux-element/index.js";
import { FIELD_STATES_SPEC } from "./field-states.data.js";
import type { FieldStatesProps } from "./field-states.types.js";

export const FieldStates = (props: FieldStatesProps) => (
  <UxElement spec={FIELD_STATES_SPEC} {...props} />
);
