"use client";

/**
 * CheckoutStepper：串联购物车、配送、支付与完成的结账步骤条，推进时连接线注满色彩且当前步带呼吸光环。
 */
import { UxElement } from "../ux-element/index.js";
import { CHECKOUT_STEPPER_SPEC } from "./checkout-stepper.data.js";
import type { CheckoutStepperProps } from "./checkout-stepper.types.js";

export const CheckoutStepper = (props: CheckoutStepperProps) => (
  <UxElement spec={CHECKOUT_STEPPER_SPEC} {...props} />
);
