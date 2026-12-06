"use client";

/**
 * PinKeypad：仿银行应用六位随机数字键盘，输错时圆点变红晃动清空并重排按键，输对则聚合为绿色对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { PIN_KEYPAD_SPEC } from "./pin-keypad.data.js";
import type { PinKeypadProps } from "./pin-keypad.types.js";

export const PinKeypad = (props: PinKeypadProps) => <UxElement spec={PIN_KEYPAD_SPEC} {...props} />;
