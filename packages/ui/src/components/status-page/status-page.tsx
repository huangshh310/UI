"use client";

/**
 * StatusPage：展示各系统近三十天可用率柱状条的服务状态页，悬停查看每日详情并可展开历史故障。
 */
import { UxElement } from "../ux-element/index.js";
import { STATUS_PAGE_SPEC } from "./status-page.data.js";
import type { StatusPageProps } from "./status-page.types.js";

export const StatusPage = (props: StatusPageProps) => (
  <UxElement spec={STATUS_PAGE_SPEC} {...props} />
);
