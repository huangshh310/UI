"use client";

/**
 * ParallaxMountains：滚动视差山景画卷随页面滚动让天空、群山与森林错速移动，落日缓缓沉入山后并过渡为暮色。
 */
import { UxElement } from "../ux-element/index.js";
import { PARALLAX_MOUNTAINS_SPEC } from "./parallax-mountains.data.js";
import type { ParallaxMountainsProps } from "./parallax-mountains.types.js";

export const ParallaxMountains = (props: ParallaxMountainsProps) => (
  <UxElement spec={PARALLAX_MOUNTAINS_SPEC} {...props} />
);
