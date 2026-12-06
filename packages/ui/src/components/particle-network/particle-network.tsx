"use client";

/**
 * ParticleNetwork：动态星座粒子网格在微粒靠近时自动连线，光标加入连线并吸引粒子，点击任意处可迸发新粒子。
 */
import { UxElement } from "../ux-element/index.js";
import { PARTICLE_NETWORK_SPEC } from "./particle-network.data.js";
import type { ParticleNetworkProps } from "./particle-network.types.js";

export const ParticleNetwork = (props: ParticleNetworkProps) => (
  <UxElement spec={PARTICLE_NETWORK_SPEC} {...props} />
);
