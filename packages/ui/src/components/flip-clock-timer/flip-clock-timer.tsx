"use client";

/**
 * FlipClockTimer：机械翻页倒计时器，仅变动数字执行折叶翻转，最后十秒变橙提示并在结束时轻震提醒。
 */
import { UxElement } from "../ux-element/index.js";
import { FLIP_CLOCK_TIMER_SPEC } from "./flip-clock-timer.data.js";
import type { FlipClockTimerProps } from "./flip-clock-timer.types.js";

export const FlipClockTimer = (props: FlipClockTimerProps) => (
  <UxElement spec={FLIP_CLOCK_TIMER_SPEC} {...props} />
);
