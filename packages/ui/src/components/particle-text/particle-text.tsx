"use client";

/**
 * ParticleText：光点粒子文字汇集动画使微粒弹性聚合成词，光标靠近时自动散开避让，点击可重组切换下一词汇。
 */
import { UxElement } from "../ux-element/index.js";
import { PARTICLE_TEXT_SPEC } from "./particle-text.data.js";
import type { ParticleTextProps } from "./particle-text.types.js";

export const ParticleText = (props: ParticleTextProps) => (
  <UxElement spec={PARTICLE_TEXT_SPEC} {...props} />
);
