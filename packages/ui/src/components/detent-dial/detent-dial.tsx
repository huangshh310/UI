"use client";

/**
 * DetentDial：仿音响物理旋钮打造的棘轮刻度盘，转动时逐格吸附点亮刻度并同步调节音量图标声波与读数。
 */
import { UxElement } from "../ux-element/index.js";
import { DETENT_DIAL_SPEC } from "./detent-dial.data.js";
import type { DetentDialProps } from "./detent-dial.types.js";

export const DetentDial = (props: DetentDialProps) => (
  <UxElement spec={DETENT_DIAL_SPEC} {...props} />
);
