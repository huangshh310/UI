"use client";

/**
 * ReceiptFold：可折叠电子收据默认收起仅露出实付总额，点击明细后纸张向下展开显示消费清单与税费并支持收拢。
 */
import { UxElement } from "../ux-element/index.js";
import { RECEIPT_FOLD_SPEC } from "./receipt-fold.data.js";
import type { ReceiptFoldProps } from "./receipt-fold.types.js";

export const ReceiptFold = (props: ReceiptFoldProps) => (
  <UxElement spec={RECEIPT_FOLD_SPEC} {...props} />
);
