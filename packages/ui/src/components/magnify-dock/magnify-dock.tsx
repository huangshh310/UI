"use client";

/**
 * MagnifyDock：底部应用坞随指针靠近平滑放大抬升图标并推开邻位让出空间，点击图标弹跳启动并亮起运行圆点。
 */
import { UxElement } from "../ux-element/index.js";
import { MAGNIFY_DOCK_SPEC } from "./magnify-dock.data.js";
import type { MagnifyDockProps } from "./magnify-dock.types.js";

export const MagnifyDock = (props: MagnifyDockProps) => (
  <UxElement spec={MAGNIFY_DOCK_SPEC} {...props} />
);
