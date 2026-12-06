"use client";

/**
 * ErrorRetry：加载失败的插头组件带自动重试倒计时环，连接成功时插头插回亮起绿灯并展开图表。
 */
import { UxElement } from "../ux-element/index.js";
import { ERROR_RETRY_SPEC } from "./error-retry.data.js";
import type { ErrorRetryProps } from "./error-retry.types.js";

export const ErrorRetry = (props: ErrorRetryProps) => (
  <UxElement spec={ERROR_RETRY_SPEC} {...props} />
);
