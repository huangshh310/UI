"use client";

/**
 * ArticlePaywall：长文读至中段自然渐隐截断并弹出会员付费墙，支持月付年付切换与一键解锁全文。
 */
import { UxElement } from "../ux-element/index.js";
import { ARTICLE_PAYWALL_SPEC } from "./article-paywall.data.js";
import type { ArticlePaywallProps } from "./article-paywall.types.js";

export const ArticlePaywall = (props: ArticlePaywallProps) => (
  <UxElement spec={ARTICLE_PAYWALL_SPEC} {...props} />
);
