"use client";

/**
 * BreadcrumbOverflow：自动折叠中间路径的面包屑导航，点击省略号横向弹开隐藏层级并支持回退截断后续路径。
 */
import { UxElement } from "../ux-element/index.js";
import { BREADCRUMB_OVERFLOW_SPEC } from "./breadcrumb-overflow.data.js";
import type { BreadcrumbOverflowProps } from "./breadcrumb-overflow.types.js";

export const BreadcrumbOverflow = (props: BreadcrumbOverflowProps) => (
  <UxElement spec={BREADCRUMB_OVERFLOW_SPEC} {...props} />
);
