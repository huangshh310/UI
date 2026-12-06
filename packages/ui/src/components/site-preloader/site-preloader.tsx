"use client";

/**
 * SitePreloader：百分比计数配合进度条升至满值后，加载遮罩上下对开退场并依次展现首屏内容。
 */
import { UxElement } from "../ux-element/index.js";
import { SITE_PRELOADER_SPEC } from "./site-preloader.data.js";
import type { SitePreloaderProps } from "./site-preloader.types.js";

export const SitePreloader = (props: SitePreloaderProps) => (
  <UxElement spec={SITE_PRELOADER_SPEC} {...props} />
);
