"use client";

/**
 * KeyholeZoom：随滚动推进穿越钥匙孔的镜头缩放转场，门板逐步虚化退出后展现星空夜景与闪烁标题文案。
 */
import { UxElement } from "../ux-element/index.js";
import { KEYHOLE_ZOOM_SPEC } from "./keyhole-zoom.data.js";
import type { KeyholeZoomProps } from "./keyhole-zoom.types.js";

export const KeyholeZoom = (props: KeyholeZoomProps) => (
  <UxElement spec={KEYHOLE_ZOOM_SPEC} {...props} />
);
