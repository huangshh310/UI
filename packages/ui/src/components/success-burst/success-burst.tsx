"use client";

/**
 * SuccessBurst：勾选待办触发粒子迸溅与进度推进，全部完成后撒下彩带并升起徽章与连胜数字庆祝页。
 */
import { UxElement } from "../ux-element/index.js";
import { SUCCESS_BURST_SPEC } from "./success-burst.data.js";
import type { SuccessBurstProps } from "./success-burst.types.js";

export const SuccessBurst = (props: SuccessBurstProps) => (
  <UxElement spec={SUCCESS_BURST_SPEC} {...props} />
);
