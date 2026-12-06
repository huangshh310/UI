"use client";

/**
 * Ridgeline：跨年代每日气温山脊图按月叠放曲线并依均温冷暖着色，切换年份后全体曲线右移变暖且支持悬停聚焦。
 */
import { UxElement } from "../ux-element/index.js";
import { RIDGELINE_SPEC } from "./ridgeline.data.js";
import type { RidgelineProps } from "./ridgeline.types.js";

export const Ridgeline = (props: RidgelineProps) => <UxElement spec={RIDGELINE_SPEC} {...props} />;
