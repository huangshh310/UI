"use client";

/**
 * PlanCompareTable：三档方案横向对比表支持表头吸顶与悬停整列高亮，开启仅看差异开关即可自动折叠完全相同的行。
 */
import { UxElement } from "../ux-element/index.js";
import { PLAN_COMPARE_TABLE_SPEC } from "./plan-compare-table.data.js";
import type { PlanCompareTableProps } from "./plan-compare-table.types.js";

export const PlanCompareTable = (props: PlanCompareTableProps) => (
  <UxElement spec={PLAN_COMPARE_TABLE_SPEC} {...props} />
);
