"use client";

/**
 * FocusMode：开启专注模式后四周通知标签依次模糊退场，月牙图标呼吸发光并启动二十五分钟倒计时。
 */
import { UxElement } from "../ux-element/index.js";
import { FOCUS_MODE_SPEC } from "./focus-mode.data.js";
import type { FocusModeProps } from "./focus-mode.types.js";

export const FocusMode = (props: FocusModeProps) => <UxElement spec={FOCUS_MODE_SPEC} {...props} />;
