"use client";

/**
 * CancelSaveOffer：订阅取消挽留弹窗流程，根据用户选择的离开原因匹配专属折扣或暂停方案并更新卡片。
 */
import { UxElement } from "../ux-element/index.js";
import { CANCEL_SAVE_OFFER_SPEC } from "./cancel-save-offer.data.js";
import type { CancelSaveOfferProps } from "./cancel-save-offer.types.js";

export const CancelSaveOffer = (props: CancelSaveOfferProps) => (
  <UxElement spec={CANCEL_SAVE_OFFER_SPEC} {...props} />
);
