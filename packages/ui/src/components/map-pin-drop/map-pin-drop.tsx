"use client";

/**
 * MapPinDrop：在地图空位点击时图钉从天而降弹跳落定并扩散涟漪，底部卡片同步滑出该位置地址，再点拔除。
 */
import { UxElement } from "../ux-element/index.js";
import { MAP_PIN_DROP_SPEC } from "./map-pin-drop.data.js";
import type { MapPinDropProps } from "./map-pin-drop.types.js";

export const MapPinDrop = (props: MapPinDropProps) => (
  <UxElement spec={MAP_PIN_DROP_SPEC} {...props} />
);
