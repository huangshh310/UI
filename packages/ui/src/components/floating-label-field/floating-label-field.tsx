"use client";

/**
 * FloatingLabelField：带缺口边框的浮动标签输入框，聚焦时标签升入边框缺口，校验失败震动并展开错误提示。
 */
import { UxElement } from "../ux-element/index.js";
import { FLOATING_LABEL_FIELD_SPEC } from "./floating-label-field.data.js";
import type { FloatingLabelFieldProps } from "./floating-label-field.types.js";

export const FloatingLabelField = (props: FloatingLabelFieldProps) => (
  <UxElement spec={FLOATING_LABEL_FIELD_SPEC} {...props} />
);
