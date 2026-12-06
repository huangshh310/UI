"use client";

/**
 * SplitActionButton：集成了主操作与下拉菜单的拆分按钮，选定方式后可直接触发按钮内嵌进度与完成态。
 */
import { UxElement } from "../ux-element/index.js";
import { SPLIT_ACTION_BUTTON_SPEC } from "./split-action-button.data.js";
import type { SplitActionButtonProps } from "./split-action-button.types.js";

export const SplitActionButton = (props: SplitActionButtonProps) => (
  <UxElement spec={SPLIT_ACTION_BUTTON_SPEC} {...props} />
);
