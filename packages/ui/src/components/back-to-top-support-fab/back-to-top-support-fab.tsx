"use client";

/**
 * BackToTopSupportFab：右下角双悬浮按钮组，上方圆环实时显示阅读进度回顶，下方气泡可原地展开客服面板。
 */
import { UxElement } from "../ux-element/index.js";
import { BACK_TO_TOP_SUPPORT_FAB_SPEC } from "./back-to-top-support-fab.data.js";
import type { BackToTopSupportFabProps } from "./back-to-top-support-fab.types.js";

export const BackToTopSupportFab = (props: BackToTopSupportFabProps) => (
  <UxElement spec={BACK_TO_TOP_SUPPORT_FAB_SPEC} {...props} />
);
