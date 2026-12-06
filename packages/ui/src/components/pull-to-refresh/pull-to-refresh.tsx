"use client";

/**
 * PullToRefresh：下拉刷新列表提供阻尼橡皮筋手感与进度环旋转反馈，越过阈值松手后旋转加载并从顶部滑入新动态。
 */
import { UxElement } from "../ux-element/index.js";
import { PULL_TO_REFRESH_SPEC } from "./pull-to-refresh.data.js";
import type { PullToRefreshProps } from "./pull-to-refresh.types.js";

export const PullToRefresh = (props: PullToRefreshProps) => (
  <UxElement spec={PULL_TO_REFRESH_SPEC} {...props} />
);
