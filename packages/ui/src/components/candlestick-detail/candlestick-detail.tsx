"use client";

/**
 * CandlestickDetail：展示五个交易日开盘、最高、最低与收盘价的 K 线图，点击单根柱体即可查看当日明细。
 */
import { UxElement } from "../ux-element/index.js";
import { CANDLESTICK_DETAIL_SPEC } from "./candlestick-detail.data.js";
import type { CandlestickDetailProps } from "./candlestick-detail.types.js";

export const CandlestickDetail = (props: CandlestickDetailProps) => (
  <UxElement spec={CANDLESTICK_DETAIL_SPEC} {...props} />
);
