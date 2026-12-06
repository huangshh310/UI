"use client";

/**
 * TrustBadges：带周期性高光掠过的安全合规认证徽章列，点击翻转查看发证方与有效期并可触发实时核验盖章。
 */
import { UxElement } from "../ux-element/index.js";
import { TRUST_BADGES_SPEC } from "./trust-badges.data.js";
import type { TrustBadgesProps } from "./trust-badges.types.js";

export const TrustBadges = (props: TrustBadgesProps) => (
  <UxElement spec={TRUST_BADGES_SPEC} {...props} />
);
