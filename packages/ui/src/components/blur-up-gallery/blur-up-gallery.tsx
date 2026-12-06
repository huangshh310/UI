"use client";

/**
 * BlurUpGallery：渐进式模糊加载画廊，先呈现低清占位与进度条并在加载完成瞬间锐化定格与浮现标题。
 */
import { UxElement } from "../ux-element/index.js";
import { BLUR_UP_GALLERY_SPEC } from "./blur-up-gallery.data.js";
import type { BlurUpGalleryProps } from "./blur-up-gallery.types.js";

export const BlurUpGallery = (props: BlurUpGalleryProps) => (
  <UxElement spec={BLUR_UP_GALLERY_SPEC} {...props} />
);
