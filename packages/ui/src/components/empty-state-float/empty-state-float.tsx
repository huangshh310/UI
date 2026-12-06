"use client";

/**
 * EmptyStateFloat：空状态文件夹会随模板悬停探出纸张，选择后吞入模板生成列表，清空后再度恢复漂浮。
 */
import { UxElement } from "../ux-element/index.js";
import { EMPTY_STATE_FLOAT_SPEC } from "./empty-state-float.data.js";
import type { EmptyStateFloatProps } from "./empty-state-float.types.js";

export const EmptyStateFloat = (props: EmptyStateFloatProps) => (
  <UxElement spec={EMPTY_STATE_FLOAT_SPEC} {...props} />
);
