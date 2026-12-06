"use client";

/**
 * HoldToDelete：防误触长按删除按钮，持续按住时红色填充逐步蓄满才触发销毁纸张动效，并支持一键撤销恢复。
 */
import { UxElement } from "../ux-element/index.js";
import { HOLD_TO_DELETE_SPEC } from "./hold-to-delete.data.js";
import type { HoldToDeleteProps } from "./hold-to-delete.types.js";

export const HoldToDelete = (props: HoldToDeleteProps) => (
  <UxElement spec={HOLD_TO_DELETE_SPEC} {...props} />
);
