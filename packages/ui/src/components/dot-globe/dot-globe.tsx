"use client";

/**
 * DotGlobe：点阵地球持续旋转并散发城市访问涟漪，支持惯性拖拽转动与悬停查看访客数据。
 */
import { UxElement } from "../ux-element/index.js";
import { DOT_GLOBE_SPEC } from "./dot-globe.data.js";
import type { DotGlobeProps } from "./dot-globe.types.js";

export const DotGlobe = (props: DotGlobeProps) => <UxElement spec={DOT_GLOBE_SPEC} {...props} />;
