"use client";

/**
 * LaptopLid：可交互 3D 笔记本电脑，掀开屏幕跨过阈值即触发开机进度条、桌面亮起与键盘背光呼吸效果。
 */
import { UxElement } from "../ux-element/index.js";
import { LAPTOP_LID_SPEC } from "./laptop-lid.data.js";
import type { LaptopLidProps } from "./laptop-lid.types.js";

export const LaptopLid = (props: LaptopLidProps) => <UxElement spec={LAPTOP_LID_SPEC} {...props} />;
