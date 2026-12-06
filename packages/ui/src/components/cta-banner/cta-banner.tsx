"use client";

/**
 * CtaBanner：带鼠标跟随柔光与周期扫光按钮的渐变号召行动卡片，按压按钮呈现细腻的挤压弹性反馈。
 */
import { UxElement } from "../ux-element/index.js";
import { CTA_BANNER_SPEC } from "./cta-banner.data.js";
import type { CtaBannerProps } from "./cta-banner.types.js";

export const CtaBanner = (props: CtaBannerProps) => <UxElement spec={CTA_BANNER_SPEC} {...props} />;
