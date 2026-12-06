"use client";

/**
 * BentoFeatures：错落排布的便当盒网格产品特性展示区，悬停每个卡片都会上浮并触发专属微动效演示。
 */
import { UxElement } from "../ux-element/index.js";
import { BENTO_FEATURES_SPEC } from "./bento-features.data.js";
import type { BentoFeaturesProps } from "./bento-features.types.js";

export const BentoFeatures = (props: BentoFeaturesProps) => (
  <UxElement spec={BENTO_FEATURES_SPEC} {...props} />
);
