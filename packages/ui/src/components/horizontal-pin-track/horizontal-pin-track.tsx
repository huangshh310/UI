"use client";

/**
 * HorizontalPinTrack：纵向滚动驱动的横向钉住轨道，卡片内容随纵滚横向平移并伴随大号数字错层视差与进度指示。
 */
import { UxElement } from "../ux-element/index.js";
import { HORIZONTAL_PIN_TRACK_SPEC } from "./horizontal-pin-track.data.js";
import type { HorizontalPinTrackProps } from "./horizontal-pin-track.types.js";

export const HorizontalPinTrack = (props: HorizontalPinTrackProps) => (
  <UxElement spec={HORIZONTAL_PIN_TRACK_SPEC} {...props} />
);
