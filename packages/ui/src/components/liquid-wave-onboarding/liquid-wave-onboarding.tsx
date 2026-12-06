"use client";

/**
 * LiquidWaveOnboarding：液态波浪转场引导页，切换页面时新主题色化作翻涌波浪从底部漫过全屏，随后浮现图文与拉伸圆点。
 */
import { UxElement } from "../ux-element/index.js";
import { LIQUID_WAVE_ONBOARDING_SPEC } from "./liquid-wave-onboarding.data.js";
import type { LiquidWaveOnboardingProps } from "./liquid-wave-onboarding.types.js";

export const LiquidWaveOnboarding = (props: LiquidWaveOnboardingProps) => (
  <UxElement spec={LIQUID_WAVE_ONBOARDING_SPEC} {...props} />
);
