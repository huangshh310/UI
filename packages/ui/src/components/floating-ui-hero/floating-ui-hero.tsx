"use client";

/**
 * FloatingUiHero：首屏主界面四周悬浮多张功能微卡片，随指针产生不同景深的视差偏移并定时轮播收款额。
 */
import { UxElement } from "../ux-element/index.js";
import { FLOATING_UI_HERO_SPEC } from "./floating-ui-hero.data.js";
import type { FloatingUiHeroProps } from "./floating-ui-hero.types.js";

export const FloatingUiHero = (props: FloatingUiHeroProps) => (
  <UxElement spec={FLOATING_UI_HERO_SPEC} {...props} />
);
