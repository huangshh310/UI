"use client";

/**
 * InlineEditField：点击标题原位转为同字号输入框并展开底线，回车保存时扫过绿色高光并刷新编辑时间，Esc 取消。
 */
import { UxElement } from "../ux-element/index.js";
import { INLINE_EDIT_FIELD_SPEC } from "./inline-edit-field.data.js";
import type { InlineEditFieldProps } from "./inline-edit-field.types.js";

export const InlineEditField = (props: InlineEditFieldProps) => (
  <UxElement spec={INLINE_EDIT_FIELD_SPEC} {...props} />
);
