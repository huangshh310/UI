"use client";

/**
 * BoxplotOutliers：展示响应耗时分布的箱线图组件，点击右侧异常离群红点即可弹出并查看对应请求详情。
 */
import { UxElement } from "../ux-element/index.js";
import { BOXPLOT_OUTLIERS_SPEC } from "./boxplot-outliers.data.js";
import type { BoxplotOutliersProps } from "./boxplot-outliers.types.js";

export const BoxplotOutliers = (props: BoxplotOutliersProps) => (
  <UxElement spec={BOXPLOT_OUTLIERS_SPEC} {...props} />
);
