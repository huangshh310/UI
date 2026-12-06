"use client";

/**
 * BackToTopRocket：下滑页面后浮现带阅读进度环的返回顶部按钮，点击后箭头化作火箭喷焰升空回顶。
 */
import { UxElement } from "../ux-element/index.js";
import { BACK_TO_TOP_ROCKET_SPEC } from "./back-to-top-rocket.data.js";
import type { BackToTopRocketProps } from "./back-to-top-rocket.types.js";

export const BackToTopRocket = (props: BackToTopRocketProps) => (
  <UxElement spec={BACK_TO_TOP_ROCKET_SPEC} {...props} />
);
