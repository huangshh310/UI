"use client";

/**
 * Metro：在线路图上对比直达与换乘出行方案，切换路线即可加深高亮对应区段并突出显示预计耗时。
 */
import { UxElement } from "../ux-element/index.js";
import { METRO_SPEC } from "./metro.data.js";
import type { MetroProps } from "./metro.types.js";

export const Metro = (props: MetroProps) => <UxElement spec={METRO_SPEC} {...props} />;
