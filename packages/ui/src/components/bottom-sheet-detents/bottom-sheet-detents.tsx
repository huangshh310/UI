"use client";

/**
 * BottomSheetDetents：支持三段停靠高度的底部抽屉，拖拽跟手并结合惯性弹性吸附，完全展开时背景微缩变暗。
 */
import { UxElement } from "../ux-element/index.js";
import { BOTTOM_SHEET_DETENTS_SPEC } from "./bottom-sheet-detents.data.js";
import type { BottomSheetDetentsProps } from "./bottom-sheet-detents.types.js";

export const BottomSheetDetents = (props: BottomSheetDetentsProps) => (
  <UxElement spec={BOTTOM_SHEET_DETENTS_SPEC} {...props} />
);
