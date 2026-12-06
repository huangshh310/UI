"use client";

/**
 * PermissionMatrix：角色权限矩阵表用于按角色开关查看、编辑与分享权限，点击单元格即可切换且所有者核心权限锁定。
 */
import { UxElement } from "../ux-element/index.js";
import { PERMISSION_MATRIX_SPEC } from "./permission-matrix.data.js";
import type { PermissionMatrixProps } from "./permission-matrix.types.js";

export const PermissionMatrix = (props: PermissionMatrixProps) => (
  <UxElement spec={PERMISSION_MATRIX_SPEC} {...props} />
);
