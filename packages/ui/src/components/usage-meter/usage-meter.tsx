"use client";

/**
 * UsageMeter：实时攀升的套餐用量仪表条，超过八成自动变橙预警并可开启虚线预测展示月底预计超额日期。
 */
import { UxElement } from "../ux-element/index.js";
import { USAGE_METER_SPEC } from "./usage-meter.data.js";
import type { UsageMeterProps } from "./usage-meter.types.js";

export const UsageMeter = (props: UsageMeterProps) => (
  <UxElement spec={USAGE_METER_SPEC} {...props} />
);
