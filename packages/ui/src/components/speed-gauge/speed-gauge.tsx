"use client";

/**
 * SpeedGauge：点击开始测速后依次测量延迟、下载与上传速率，仪表指针随实时曲线抖动攀升。
 */
import { UxElement } from "../ux-element/index.js";
import { SPEED_GAUGE_SPEC } from "./speed-gauge.data.js";
import type { SpeedGaugeProps } from "./speed-gauge.types.js";

export const SpeedGauge = (props: SpeedGaugeProps) => (
  <UxElement spec={SPEED_GAUGE_SPEC} {...props} />
);
