"use client";

/**
 * DashboardSidebar：支持弹性高亮切换与边缘圆钮折叠的后台侧边栏，收起时文字融隐并流畅收缩为纯图标窄栏。
 */
import { UxElement } from "../ux-element/index.js";
import { DASHBOARD_SIDEBAR_SPEC } from "./dashboard-sidebar.data.js";
import type { DashboardSidebarProps } from "./dashboard-sidebar.types.js";

export const DashboardSidebar = (props: DashboardSidebarProps) => (
  <UxElement spec={DASHBOARD_SIDEBAR_SPEC} {...props} />
);
