"use client";

/**
 * DetailSidePanel：点击列表行从右侧滑出的详情侧边面板，支持通过顶部箭头或快捷键上下切换客户并联动高亮。
 */
import { UxElement } from "../ux-element/index.js";
import { DETAIL_SIDE_PANEL_SPEC } from "./detail-side-panel.data.js";
import type { DetailSidePanelProps } from "./detail-side-panel.types.js";

export const DetailSidePanel = (props: DetailSidePanelProps) => (
  <UxElement spec={DETAIL_SIDE_PANEL_SPEC} {...props} />
);
