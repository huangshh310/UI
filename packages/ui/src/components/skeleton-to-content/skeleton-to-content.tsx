"use client";

/**
 * SkeletonToContent：单束扫光掠过灰色骨架屏后自上而下渐显真实动态，图片从模糊逐步过渡为清晰。
 */
import { UxElement } from "../ux-element/index.js";
import { SKELETON_TO_CONTENT_SPEC } from "./skeleton-to-content.data.js";
import type { SkeletonToContentProps } from "./skeleton-to-content.types.js";

export const SkeletonToContent = (props: SkeletonToContentProps) => (
  <UxElement spec={SKELETON_TO_CONTENT_SPEC} {...props} />
);
