"use client";

/**
 * TraceSpans：将单次请求拆解为嵌套调用跨度的链路追踪视图，点击任意横条即可高亮该阶段并显示耗时详情。
 */
import { UxElement } from "../ux-element/index.js";
import { TRACE_SPANS_SPEC } from "./trace-spans.data.js";
import type { TraceSpansProps } from "./trace-spans.types.js";

export const TraceSpans = (props: TraceSpansProps) => (
  <UxElement spec={TRACE_SPANS_SPEC} {...props} />
);
