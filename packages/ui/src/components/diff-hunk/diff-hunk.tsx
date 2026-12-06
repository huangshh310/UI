"use client";

/**
 * DiffHunk：用于逐块审阅代码变更的 Diff 审阅面板，点击采纳或保留原版即可立刻清理对应增删行。
 */
import { UxElement } from "../ux-element/index.js";
import { DIFF_HUNK_SPEC } from "./diff-hunk.data.js";
import type { DiffHunkProps } from "./diff-hunk.types.js";

export const DiffHunk = (props: DiffHunkProps) => <UxElement spec={DIFF_HUNK_SPEC} {...props} />;
