"use client";

/**
 * ContextMenuOrigin：从光标处绽放的右键上下文菜单，靠近边缘自动反向展开且二级分享菜单由侧方滑入。
 */
import { UxElement } from "../ux-element/index.js";
import { CONTEXT_MENU_ORIGIN_SPEC } from "./context-menu-origin.data.js";
import type { ContextMenuOriginProps } from "./context-menu-origin.types.js";

export const ContextMenuOrigin = (props: ContextMenuOriginProps) => (
  <UxElement spec={CONTEXT_MENU_ORIGIN_SPEC} {...props} />
);
