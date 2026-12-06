"use client";

/**
 * CanaryRollout：金丝雀灰度发布控制台，分步提升放量比例并同步点亮用户网格，支持随时一键回滚。
 */
import { UxElement } from "../ux-element/index.js";
import { CANARY_ROLLOUT_SPEC } from "./canary-rollout.data.js";
import type { CanaryRolloutProps } from "./canary-rollout.types.js";

export const CanaryRollout = (props: CanaryRolloutProps) => (
  <UxElement spec={CANARY_ROLLOUT_SPEC} {...props} />
);
