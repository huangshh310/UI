"use client";

/**
 * ImageOptimizer：图片压缩对比工具，切换格式与调节画质时体积条即时收缩，拖动分界线可对照画质。
 */
import { UxElement } from "../ux-element/index.js";
import { IMAGE_OPTIMIZER_SPEC } from "./image-optimizer.data.js";
import type { ImageOptimizerProps } from "./image-optimizer.types.js";

export const ImageOptimizer = (props: ImageOptimizerProps) => (
  <UxElement spec={IMAGE_OPTIMIZER_SPEC} {...props} />
);
