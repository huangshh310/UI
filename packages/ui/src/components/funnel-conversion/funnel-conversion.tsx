"use client";

/**
 * FunnelConversion：展示从访问到购买各环节流失比例的转化漏斗图，点击任意阶段可钻取查看主要流失原因。
 */
import { UxElement } from "../ux-element/index.js";
import { FUNNEL_CONVERSION_SPEC } from "./funnel-conversion.data.js";
import type { FunnelConversionProps } from "./funnel-conversion.types.js";

export const FunnelConversion = (props: FunnelConversionProps) => (
  <UxElement spec={FUNNEL_CONVERSION_SPEC} {...props} />
);
