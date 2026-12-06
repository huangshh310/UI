"use client";

/**
 * MergeConflict：文本冲突行合并视图，逐行选择保留己方或团队版本后即可在原地实时拼接生成最终文档。
 */
import { UxElement } from "../ux-element/index.js";
import { MERGE_CONFLICT_SPEC } from "./merge-conflict.data.js";
import type { MergeConflictProps } from "./merge-conflict.types.js";

export const MergeConflict = (props: MergeConflictProps) => (
  <UxElement spec={MERGE_CONFLICT_SPEC} {...props} />
);
