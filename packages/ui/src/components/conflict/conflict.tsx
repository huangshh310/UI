"use client";

/**
 * Conflict：直观标出两场重叠会议的日程冲突修复工具，一键将较晚会议移入空闲时段并支持随时还原。
 */
import { UxElement } from "../ux-element/index.js";
import { CONFLICT_SPEC } from "./conflict.data.js";
import type { ConflictProps } from "./conflict.types.js";

export const Conflict = (props: ConflictProps) => <UxElement spec={CONFLICT_SPEC} {...props} />;
