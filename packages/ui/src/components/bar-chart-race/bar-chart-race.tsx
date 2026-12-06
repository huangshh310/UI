"use client";

/**
 * BarChartRace：自动竞速并实时换位排名的动态条形图，支持暂停并拖动底部年份进度条回看任意年份。
 */
import { UxElement } from "../ux-element/index.js";
import { BAR_CHART_RACE_SPEC } from "./bar-chart-race.data.js";
import type { BarChartRaceProps } from "./bar-chart-race.types.js";

export const BarChartRace = (props: BarChartRaceProps) => (
  <UxElement spec={BAR_CHART_RACE_SPEC} {...props} />
);
