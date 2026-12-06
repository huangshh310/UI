"use client";

/**
 * GuidedSpotlight：应用界面聚光灯新手引导，遮罩镂空框随步骤流畅滑向各核心控件，并附带指向气泡说明。
 */
import { UxElement } from "../ux-element/index.js";
import { GUIDED_SPOTLIGHT_SPEC } from "./guided-spotlight.data.js";
import type { GuidedSpotlightProps } from "./guided-spotlight.types.js";

export const GuidedSpotlight = (props: GuidedSpotlightProps) => (
  <UxElement spec={GUIDED_SPOTLIGHT_SPEC} {...props} />
);
