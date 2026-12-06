"use client";

/**
 * JsonTree：嵌套结构 JSON 值树编辑器，根据字符串、数字与布尔类型自动匹配控件以保持原数据类型。
 */
import { UxElement } from "../ux-element/index.js";
import { JSON_TREE_SPEC } from "./json-tree.data.js";
import type { JsonTreeProps } from "./json-tree.types.js";

export const JsonTree = (props: JsonTreeProps) => <UxElement spec={JSON_TREE_SPEC} {...props} />;
