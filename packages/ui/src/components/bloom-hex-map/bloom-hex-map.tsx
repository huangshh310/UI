"use client";

/**
 * BloomHexMap：六边形网格地图随时间轴推进自南向北绽放樱花，悬停任意区域可查看花期与绽放阶段。
 */
import { UxElement } from "../ux-element/index.js";
import { BLOOM_HEX_MAP_SPEC } from "./bloom-hex-map.data.js";
import type { BloomHexMapProps } from "./bloom-hex-map.types.js";

export const BloomHexMap = (props: BloomHexMapProps) => (
  <UxElement spec={BLOOM_HEX_MAP_SPEC} {...props} />
);
