"use client";

/**
 * ClipRevealPhotos：随滚动从中心窄缝向两侧拉开呈现的照片视效，图片微缩逼近并在展开完成时浮现标题说明。
 */
import { UxElement } from "../ux-element/index.js";
import { CLIP_REVEAL_PHOTOS_SPEC } from "./clip-reveal-photos.data.js";
import type { ClipRevealPhotosProps } from "./clip-reveal-photos.types.js";

export const ClipRevealPhotos = (props: ClipRevealPhotosProps) => (
  <UxElement spec={CLIP_REVEAL_PHOTOS_SPEC} {...props} />
);
