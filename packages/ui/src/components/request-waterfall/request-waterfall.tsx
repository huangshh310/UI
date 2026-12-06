"use client";

/**
 * RequestWaterfall：网络请求耗时瀑布图将加载拆解为等待、TLS 与传输阶段，点击请求名称可聚焦高亮其传输阶段耗时。
 */
import { UxElement } from "../ux-element/index.js";
import { REQUEST_WATERFALL_SPEC } from "./request-waterfall.data.js";
import type { RequestWaterfallProps } from "./request-waterfall.types.js";

export const RequestWaterfall = (props: RequestWaterfallProps) => (
  <UxElement spec={REQUEST_WATERFALL_SPEC} {...props} />
);
