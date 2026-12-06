"use client";

/**
 * ReleasePromotion：版本发布晋级门禁流程将包体依次推进至开发、预发与生产环境，每次点击先执行检查再流转并支持重演。
 */
import { UxElement } from "../ux-element/index.js";
import { RELEASE_PROMOTION_SPEC } from "./release-promotion.data.js";
import type { ReleasePromotionProps } from "./release-promotion.types.js";

export const ReleasePromotion = (props: ReleasePromotionProps) => (
  <UxElement spec={RELEASE_PROMOTION_SPEC} {...props} />
);
