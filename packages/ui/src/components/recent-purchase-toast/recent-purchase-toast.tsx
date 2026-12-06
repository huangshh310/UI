"use client";

/**
 * RecentPurchaseToast：商城左下角实时下单提示，底部进度条走完自动淡出轮播，悬停可暂停计时并支持关闭不再提示。
 */
import { UxElement } from "../ux-element/index.js";
import { RECENT_PURCHASE_TOAST_SPEC } from "./recent-purchase-toast.data.js";
import type { RecentPurchaseToastProps } from "./recent-purchase-toast.types.js";

export const RecentPurchaseToast = (props: RecentPurchaseToastProps) => (
  <UxElement spec={RECENT_PURCHASE_TOAST_SPEC} {...props} />
);
