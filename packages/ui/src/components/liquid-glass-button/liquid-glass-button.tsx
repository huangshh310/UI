"use client";

/**
 * LiquidGlassButton：内含流动光感的液态玻璃胶囊按钮，按下时如水滴收缩进入加载态，完成时再度舒展并呈现对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { LIQUID_GLASS_BUTTON_SPEC } from "./liquid-glass-button.data.js";
import type { LiquidGlassButtonProps } from "./liquid-glass-button.types.js";

export const LiquidGlassButton = (props: LiquidGlassButtonProps) => (
  <UxElement spec={LIQUID_GLASS_BUTTON_SPEC} {...props} />
);
