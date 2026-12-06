"use client";

/**
 * HistogramRebin：支持动态分箱的响应时间直方图，切换分箱数量时柱条立即重新分组并高亮标出最密集的耗时区间。
 */
import { UxElement } from "../ux-element/index.js";
import { HISTOGRAM_REBIN_SPEC } from "./histogram-rebin.data.js";
import type { HistogramRebinProps } from "./histogram-rebin.types.js";

export const HistogramRebin = (props: HistogramRebinProps) => (
  <UxElement spec={HISTOGRAM_REBIN_SPEC} {...props} />
);
