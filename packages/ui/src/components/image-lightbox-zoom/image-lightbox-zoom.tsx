"use client";

/**
 * ImageLightboxZoom：缩略图平滑放大为全屏灯箱预览器，支持双击局部缩放拖拽、左右滑切图片以及下拉关闭还原。
 */
import { UxElement } from "../ux-element/index.js";
import { IMAGE_LIGHTBOX_ZOOM_SPEC } from "./image-lightbox-zoom.data.js";
import type { ImageLightboxZoomProps } from "./image-lightbox-zoom.types.js";

export const ImageLightboxZoom = (props: ImageLightboxZoomProps) => (
  <UxElement spec={IMAGE_LIGHTBOX_ZOOM_SPEC} {...props} />
);
