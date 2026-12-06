"use client";

/**
 * ResponsivePreview：响应式视口预览器支持切换设备尺寸或拖拽右缘手柄改变宽度，跨过断点时标尺闪烁且页面栅格自动重排。
 */
import { UxElement } from "../ux-element/index.js";
import { RESPONSIVE_PREVIEW_SPEC } from "./responsive-preview.data.js";
import type { ResponsivePreviewProps } from "./responsive-preview.types.js";

export const ResponsivePreview = (props: ResponsivePreviewProps) => (
  <UxElement spec={RESPONSIVE_PREVIEW_SPEC} {...props} />
);
