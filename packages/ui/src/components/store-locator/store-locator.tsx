"use client";

/**
 * StoreLocator：上方地图标记与下方门店列表双向联动的寻店视图，悬停弹跳标点，点击平滑居中定位。
 */
import { UxElement } from "../ux-element/index.js";
import { STORE_LOCATOR_SPEC } from "./store-locator.data.js";
import type { StoreLocatorProps } from "./store-locator.types.js";

export const StoreLocator = (props: StoreLocatorProps) => (
  <UxElement spec={STORE_LOCATOR_SPEC} {...props} />
);
