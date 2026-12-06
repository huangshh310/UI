"use client";

/**
 * AutocompleteCombobox：机场名称自动补全输入框，输入时实时呈现灰色预测补全与高亮过滤下拉列表。
 */
import { UxElement } from "../ux-element/index.js";
import { AUTOCOMPLETE_COMBOBOX_SPEC } from "./autocomplete-combobox.data.js";
import type { AutocompleteComboboxProps } from "./autocomplete-combobox.types.js";

export const AutocompleteCombobox = (props: AutocompleteComboboxProps) => (
  <UxElement spec={AUTOCOMPLETE_COMBOBOX_SPEC} {...props} />
);
