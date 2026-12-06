"use client";

/**
 * UnsavedChangesBar：修改配置后自顶部滑落并滚动计数的未保存提示条，拦截误离操作并提供保存提交与放弃还原。
 */
import { UxElement } from "../ux-element/index.js";
import { UNSAVED_CHANGES_BAR_SPEC } from "./unsaved-changes-bar.data.js";
import type { UnsavedChangesBarProps } from "./unsaved-changes-bar.types.js";

export const UnsavedChangesBar = (props: UnsavedChangesBarProps) => (
  <UxElement spec={UNSAVED_CHANGES_BAR_SPEC} {...props} />
);
