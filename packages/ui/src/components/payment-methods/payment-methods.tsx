"use client";

/**
 * PaymentMethods：结账支付方式单选卡片组，展示银行卡与多种本地电子钱包标识，选框随切换弹性滑移并点亮圆点。
 */
import { UxElement } from "../ux-element/index.js";
import { PAYMENT_METHODS_SPEC } from "./payment-methods.data.js";
import type { PaymentMethodsProps } from "./payment-methods.types.js";

export const PaymentMethods = (props: PaymentMethodsProps) => (
  <UxElement spec={PAYMENT_METHODS_SPEC} {...props} />
);
