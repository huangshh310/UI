"use client";

/**
 * OrbitSpinner：多轨道行星环绕同步加载动效，核心呼吸发光并更新阶段计数，同步完成时轨道收拢化为波纹对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { ORBIT_SPINNER_SPEC } from "./orbit-spinner.data.js";
import type { OrbitSpinnerProps } from "./orbit-spinner.types.js";

export const OrbitSpinner = (props: OrbitSpinnerProps) => (
  <UxElement spec={ORBIT_SPINNER_SPEC} {...props} />
);
