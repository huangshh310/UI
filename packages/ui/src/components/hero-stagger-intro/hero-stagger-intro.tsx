"use client";

/**
 * HeroStaggerIntro：落地页首屏错峰入场编排，导航、徽章、逐词标题与产品界面按节奏依次升起并从模糊聚焦。
 */
import { UxElement } from "../ux-element/index.js";
import { HERO_STAGGER_INTRO_SPEC } from "./hero-stagger-intro.data.js";
import type { HeroStaggerIntroProps } from "./hero-stagger-intro.types.js";

export const HeroStaggerIntro = (props: HeroStaggerIntroProps) => (
  <UxElement spec={HERO_STAGGER_INTRO_SPEC} {...props} />
);
