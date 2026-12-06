"use client";

/**
 * WaterfallBreakdown：从初始基数经各项收益与成本推导至总额的瀑布图，关闭成本开关后相关柱条淡出并自动重算总计。
 */
import { UxElement } from "../ux-element/index.js";
import { WATERFALL_BREAKDOWN_SPEC } from "./waterfall-breakdown.data.js";
import type { WaterfallBreakdownProps } from "./waterfall-breakdown.types.js";

export const WaterfallBreakdown = (props: WaterfallBreakdownProps) => (
  <UxElement spec={WATERFALL_BREAKDOWN_SPEC} {...props} />
);
