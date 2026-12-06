"use client";

/**
 * HoverPreviewList：悬停大字项目列表时预览图随指针滞后跟随并随移动方向微倾，切换行时图片条同步平滑上下滑动。
 */
import { UxElement } from "../ux-element/index.js";
import { HOVER_PREVIEW_LIST_SPEC } from "./hover-preview-list.data.js";
import type { HoverPreviewListProps } from "./hover-preview-list.types.js";

export const HoverPreviewList = (props: HoverPreviewListProps) => (
  <UxElement spec={HOVER_PREVIEW_LIST_SPEC} {...props} />
);
