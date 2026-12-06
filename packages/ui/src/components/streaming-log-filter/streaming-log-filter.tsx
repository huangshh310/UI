"use client";

/**
 * StreamingLogFilter：按时间顺序实时展示服务日志流，开启仅看错误开关即可瞬间过滤并保留异常日志行。
 */
import { UxElement } from "../ux-element/index.js";
import { STREAMING_LOG_FILTER_SPEC } from "./streaming-log-filter.data.js";
import type { StreamingLogFilterProps } from "./streaming-log-filter.types.js";

export const StreamingLogFilter = (props: StreamingLogFilterProps) => (
  <UxElement spec={STREAMING_LOG_FILTER_SPEC} {...props} />
);
