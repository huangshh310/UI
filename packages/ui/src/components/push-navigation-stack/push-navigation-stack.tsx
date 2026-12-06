"use client";

/**
 * PushNavigationStack：移动端推入式导航栈在点击条目后从右侧滑入详情页并使底层退暗，支持从左边缘向右拖拽跟手返回。
 */
import { UxElement } from "../ux-element/index.js";
import { PUSH_NAVIGATION_STACK_SPEC } from "./push-navigation-stack.data.js";
import type { PushNavigationStackProps } from "./push-navigation-stack.types.js";

export const PushNavigationStack = (props: PushNavigationStackProps) => (
  <UxElement spec={PUSH_NAVIGATION_STACK_SPEC} {...props} />
);
