"use client";

/**
 * SharedElementDetail：点击卡片原地平滑放大铺满屏幕展开详情，关闭时沿原路径收缩回列表卡片位置。
 */
import { UxElement } from "../ux-element/index.js";
import { SHARED_ELEMENT_DETAIL_SPEC } from "./shared-element-detail.data.js";
import type { SharedElementDetailProps } from "./shared-element-detail.types.js";

export const SharedElementDetail = (props: SharedElementDetailProps) => (
  <UxElement spec={SHARED_ELEMENT_DETAIL_SPEC} {...props} />
);
