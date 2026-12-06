"use client";

/**
 * SeatMap：剧场选座交互地图支持点选空闲座位锁定及再次点击释放，下方实时统计已选席位与总价且屏蔽已售座位。
 */
import { UxElement } from "../ux-element/index.js";
import { SEAT_MAP_SPEC } from "./seat-map.data.js";
import type { SeatMapProps } from "./seat-map.types.js";

export const SeatMap = (props: SeatMapProps) => <UxElement spec={SEAT_MAP_SPEC} {...props} />;
