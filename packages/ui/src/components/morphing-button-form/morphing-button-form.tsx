"use client";

/**
 * MorphingButtonForm：按钮点击后横向舒展为邮件订阅表单，提交时收缩为加载环并转为成功胶囊，格式有误会晃动提示。
 */
import { UxElement } from "../ux-element/index.js";
import { MORPHING_BUTTON_FORM_SPEC } from "./morphing-button-form.data.js";
import type { MorphingButtonFormProps } from "./morphing-button-form.types.js";

export const MorphingButtonForm = (props: MorphingButtonFormProps) => (
  <UxElement spec={MORPHING_BUTTON_FORM_SPEC} {...props} />
);
