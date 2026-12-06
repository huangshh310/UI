"use client";

/**
 * WeatherWidget：可按小时左右拖拽的时间天气卡片，拖动时天空在晨昏昼夜间流转且日月轨迹、云雨和气温联动变化。
 */
import { UxElement } from "../ux-element/index.js";
import { WEATHER_WIDGET_SPEC } from "./weather-widget.data.js";
import type { WeatherWidgetProps } from "./weather-widget.types.js";

export const WeatherWidget = (props: WeatherWidgetProps) => (
  <UxElement spec={WEATHER_WIDGET_SPEC} {...props} />
);
