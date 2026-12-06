"use client";

/**
 * StackedAreaIsolate：展示一周各服务资源占用的堆叠面积图，点击图例项可单独隔离查看对应层级与占比。
 */
import { UxElement } from "../ux-element/index.js";
import { STACKED_AREA_ISOLATE_SPEC } from "./stacked-area-isolate.data.js";
import type { StackedAreaIsolateProps } from "./stacked-area-isolate.types.js";

export const StackedAreaIsolate = (props: StackedAreaIsolateProps) => (
  <UxElement spec={STACKED_AREA_ISOLATE_SPEC} {...props} />
);
