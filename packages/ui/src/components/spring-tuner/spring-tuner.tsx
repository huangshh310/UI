"use client";

/**
 * SpringTuner：可实时调节刚度与阻尼的弹簧物理调试台，拖拽滑块释放后下方同步绘制位移波形。
 */
import { UxElement } from "../ux-element/index.js";
import { SPRING_TUNER_SPEC } from "./spring-tuner.data.js";
import type { SpringTunerProps } from "./spring-tuner.types.js";

export const SpringTuner = (props: SpringTunerProps) => (
  <UxElement spec={SPRING_TUNER_SPEC} {...props} />
);
