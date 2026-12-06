"use client";

/**
 * PageSpeedAudit：页面测速审计面板按时间线记录渲染胶片帧并标记最大元素时刻，同步绘制四项评分圆环与指标条。
 */
import { UxElement } from "../ux-element/index.js";
import { PAGE_SPEED_AUDIT_SPEC } from "./page-speed-audit.data.js";
import type { PageSpeedAuditProps } from "./page-speed-audit.types.js";

export const PageSpeedAudit = (props: PageSpeedAuditProps) => (
  <UxElement spec={PAGE_SPEED_AUDIT_SPEC} {...props} />
);
