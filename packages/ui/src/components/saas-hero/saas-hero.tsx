"use client";

/**
 * SaasHero：产品首屏主视觉区块包含新品徽章、逐词浮现的渐变高亮主标题、副标题以及悬停时箭头前推的双按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { SAAS_HERO_SPEC } from "./saas-hero.data.js";
import type { SaasHeroProps } from "./saas-hero.types.js";

export const SaasHero = (props: SaasHeroProps) => <UxElement spec={SAAS_HERO_SPEC} {...props} />;
