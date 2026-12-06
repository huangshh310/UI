"use client";

/**
 * RepeatForm：可动态增删的同行人信息重复表单组，点击添加按钮生成带序号的填写行，且每一行均可独立删除。
 */
import { UxElement } from "../ux-element/index.js";
import { REPEAT_FORM_SPEC } from "./repeat-form.data.js";
import type { RepeatFormProps } from "./repeat-form.types.js";

export const RepeatForm = (props: RepeatFormProps) => (
  <UxElement spec={REPEAT_FORM_SPEC} {...props} />
);
