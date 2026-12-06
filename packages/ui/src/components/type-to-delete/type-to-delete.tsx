"use client";

/**
 * TypeToDelete：危险操作删除确认弹窗，需准确输入项目全称逐字点亮校验后方可执行，删除后卡片碎片消散并留撤销。
 */
import { UxElement } from "../ux-element/index.js";
import { TYPE_TO_DELETE_SPEC } from "./type-to-delete.data.js";
import type { TypeToDeleteProps } from "./type-to-delete.types.js";

export const TypeToDelete = (props: TypeToDeleteProps) => (
  <UxElement spec={TYPE_TO_DELETE_SPEC} {...props} />
);
