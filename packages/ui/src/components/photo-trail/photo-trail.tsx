"use client";

/**
 * PhotoTrail：光标轨迹掉落照片特效，移动鼠标沿途散落倾斜照片随后缩小消散，点击可在原地扇形展开一组。
 */
import { UxElement } from "../ux-element/index.js";
import { PHOTO_TRAIL_SPEC } from "./photo-trail.data.js";
import type { PhotoTrailProps } from "./photo-trail.types.js";

export const PhotoTrail = (props: PhotoTrailProps) => (
  <UxElement spec={PHOTO_TRAIL_SPEC} {...props} />
);
