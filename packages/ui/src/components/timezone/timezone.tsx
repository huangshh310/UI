"use client";

/**
 * Timezone：同时对齐首尔、伦敦与纽约三地时间的会议时段规划器，拖动世界标准时间即可查看工作状态重合。
 */
import { UxElement } from "../ux-element/index.js";
import { TIMEZONE_SPEC } from "./timezone.data.js";
import type { TimezoneProps } from "./timezone.types.js";

export const Timezone = (props: TimezoneProps) => <UxElement spec={TIMEZONE_SPEC} {...props} />;
