"use client";

/**
 * LanguagePicker：地球按钮语言选择器，切换语言时地球经线随之旋转，按钮标签与宽度平滑自适应新语言文字。
 */
import { UxElement } from "../ux-element/index.js";
import { LANGUAGE_PICKER_SPEC } from "./language-picker.data.js";
import type { LanguagePickerProps } from "./language-picker.types.js";

export const LanguagePicker = (props: LanguagePickerProps) => (
  <UxElement spec={LANGUAGE_PICKER_SPEC} {...props} />
);
