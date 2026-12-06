"use client";

/**
 * FormErrorJump：提交表单后顶部汇总错误数量并自动滚动聚焦首个错项，点击摘要条目可直达对应输入框。
 */
import { UxElement } from "../ux-element/index.js";
import { FORM_ERROR_JUMP_SPEC } from "./form-error-jump.data.js";
import type { FormErrorJumpProps } from "./form-error-jump.types.js";

export const FormErrorJump = (props: FormErrorJumpProps) => (
  <UxElement spec={FORM_ERROR_JUMP_SPEC} {...props} />
);
