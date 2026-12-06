"use client";

/**
 * StickyBuySheet：下滑离开原购买区后底部浮现吸顶购买栏，点击购买向上延展选码面板并在加购后折叠。
 */
import { UxElement } from "../ux-element/index.js";
import { STICKY_BUY_SHEET_SPEC } from "./sticky-buy-sheet.data.js";
import type { StickyBuySheetProps } from "./sticky-buy-sheet.types.js";

export const StickyBuySheet = (props: StickyBuySheetProps) => (
  <UxElement spec={STICKY_BUY_SHEET_SPEC} {...props} />
);
