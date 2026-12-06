"use client";

/**
 * TodayPopup：支持拖拽切换三组轮播横幅的活动弹窗，勾选今日不再显示后收缩至右下角礼盒按钮并留言告别。
 */
import { UxElement } from "../ux-element/index.js";
import { TODAY_POPUP_SPEC } from "./today-popup.data.js";
import type { TodayPopupProps } from "./today-popup.types.js";

export const TodayPopup = (props: TodayPopupProps) => (
  <UxElement spec={TODAY_POPUP_SPEC} {...props} />
);
