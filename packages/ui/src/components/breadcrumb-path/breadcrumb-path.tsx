"use client";

/**
 * BreadcrumbPath：支持单行路径跳转的嵌套文件夹面包屑，点击上级目录向上回溯并可从下方进入子目录。
 */
import { UxElement } from "../ux-element/index.js";
import { BREADCRUMB_PATH_SPEC } from "./breadcrumb-path.data.js";
import type { BreadcrumbPathProps } from "./breadcrumb-path.types.js";

export const BreadcrumbPath = (props: BreadcrumbPathProps) => (
  <UxElement spec={BREADCRUMB_PATH_SPEC} {...props} />
);
