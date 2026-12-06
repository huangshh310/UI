"use client";

/**
 * KpiCountUp：关键指标数字滚轮卡片，仅变化数位独立上下滚动并同步左移趋势折线，切换指标时线形平滑变形。
 */
import { UxElement } from "../ux-element/index.js";
import { KPI_COUNT_UP_SPEC } from "./kpi-count-up.data.js";
import type { KpiCountUpProps } from "./kpi-count-up.types.js";

export const KpiCountUp = (props: KpiCountUpProps) => (
  <UxElement spec={KPI_COUNT_UP_SPEC} {...props} />
);
