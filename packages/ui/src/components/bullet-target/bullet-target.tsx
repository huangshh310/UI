"use client";

/**
 * BulletTarget：在同一刻度条上对比实际业绩与目标线的子弹图，拖动目标滑块即可重算差额与达成率。
 */
import { UxElement } from "../ux-element/index.js";
import { BULLET_TARGET_SPEC } from "./bullet-target.data.js";
import type { BulletTargetProps } from "./bullet-target.types.js";

export const BulletTarget = (props: BulletTargetProps) => (
  <UxElement spec={BULLET_TARGET_SPEC} {...props} />
);
