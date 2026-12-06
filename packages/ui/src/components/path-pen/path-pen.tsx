"use client";

/**
 * PathPen：矢量钢笔路径编辑器，拖拽虚线两端的圆形控制手柄即可实时调整曲线弯曲度，也支持键盘微调。
 */
import { UxElement } from "../ux-element/index.js";
import { PATH_PEN_SPEC } from "./path-pen.data.js";
import type { PathPenProps } from "./path-pen.types.js";

export const PathPen = (props: PathPenProps) => <UxElement spec={PATH_PEN_SPEC} {...props} />;
