"use client";

/**
 * LinearStepsProgress：小货车沿物流路径驶向各节点并点亮路面的步骤进度条，底部日志实时推入并在抵达时亮出终点旗。
 */
import { UxElement } from "../ux-element/index.js";
import { LINEAR_STEPS_PROGRESS_SPEC } from "./linear-steps-progress.data.js";
import type { LinearStepsProgressProps } from "./linear-steps-progress.types.js";

export const LinearStepsProgress = (props: LinearStepsProgressProps) => (
  <UxElement spec={LINEAR_STEPS_PROGRESS_SPEC} {...props} />
);
