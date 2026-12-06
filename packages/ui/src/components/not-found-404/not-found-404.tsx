"use client";

/**
 * NotFound404：创意 404 页面将中间零设为跟随光标的指南针，点选相近路径后自动修正地址栏并翻转为 200。
 */
import { UxElement } from "../ux-element/index.js";
import { NOT_FOUND_404_SPEC } from "./not-found-404.data.js";
import type { NotFound404Props } from "./not-found-404.types.js";

export const NotFound404 = (props: NotFound404Props) => (
  <UxElement spec={NOT_FOUND_404_SPEC} {...props} />
);
