"use client";

/**
 * NestedTree：嵌套层级文件树组件，支持展开或折叠文件夹查看缩进内容，并持续高亮当前选中的文件。
 */
import { UxElement } from "../ux-element/index.js";
import { NESTED_TREE_SPEC } from "./nested-tree.data.js";
import type { NestedTreeProps } from "./nested-tree.types.js";

export const NestedTree = (props: NestedTreeProps) => (
  <UxElement spec={NESTED_TREE_SPEC} {...props} />
);
