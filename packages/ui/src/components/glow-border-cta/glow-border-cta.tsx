"use client";

/**
 * GlowBorderCta：页面底部流光边框注册行动卡，流光随悬停加速，点击加载后切换为收件箱提示并累加团队数。
 */
import { UxElement } from "../ux-element/index.js";
import { GLOW_BORDER_CTA_SPEC } from "./glow-border-cta.data.js";
import type { GlowBorderCtaProps } from "./glow-border-cta.types.js";

export const GlowBorderCta = (props: GlowBorderCtaProps) => (
  <UxElement spec={GLOW_BORDER_CTA_SPEC} {...props} />
);
