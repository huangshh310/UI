"use client";

/**
 * ForecastBand：在实测折线之外延伸出预测置信区间带，切换不同置信度时区间带宽与上下界同步平滑变化。
 */
import { UxElement } from "../ux-element/index.js";
import { FORECAST_BAND_SPEC } from "./forecast-band.data.js";
import type { ForecastBandProps } from "./forecast-band.types.js";

export const ForecastBand = (props: ForecastBandProps) => (
  <UxElement spec={FORECAST_BAND_SPEC} {...props} />
);
