"use client";

/**
 * StatsSection：细线分隔的三栏核心指标卡片，进入视口时数字如里程表般滚动落定且支持悬停重播。
 */
import { UxElement } from "../ux-element/index.js";
import { STATS_SECTION_SPEC } from "./stats-section.data.js";
import type { StatsSectionProps } from "./stats-section.types.js";

export const StatsSection = (props: StatsSectionProps) => (
  <UxElement spec={STATS_SECTION_SPEC} {...props} />
);
