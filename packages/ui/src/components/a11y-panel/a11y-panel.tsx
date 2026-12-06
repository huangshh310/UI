"use client";

/**
 * A11yPanel：点击角落按钮展开显示设置面板，可实时调节字号、高对比度、链接高亮与行距。
 */
import { UxElement } from "../ux-element/index.js";
import { A11Y_PANEL_SPEC } from "./a11y-panel.data.js";
import type { A11yPanelProps } from "./a11y-panel.types.js";

export const A11yPanel = (props: A11yPanelProps) => <UxElement spec={A11Y_PANEL_SPEC} {...props} />;
