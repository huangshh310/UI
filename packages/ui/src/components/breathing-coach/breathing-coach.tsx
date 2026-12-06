"use client";

/**
 * BreathingCoach：通过圆环缩放引导四秒吸气、两秒屏息与四秒呼气的呼吸节奏器，全程实时显示倒计时。
 */
import { UxElement } from "../ux-element/index.js";
import { BREATHING_COACH_SPEC } from "./breathing-coach.data.js";
import type { BreathingCoachProps } from "./breathing-coach.types.js";

export const BreathingCoach = (props: BreathingCoachProps) => (
  <UxElement spec={BREATHING_COACH_SPEC} {...props} />
);
